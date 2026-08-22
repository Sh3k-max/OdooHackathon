const { pool } = require('../config/db');
const bcrypt = require('bcryptjs');

// GET /api/employees - Employee directory cards with filtering & search
exports.getAllEmployees = async (req, res, next) => {
  try {
    const { department_id, designation_id, location_id, employment_status, search } = req.query;

    let query = `
      SELECT 
        e.id AS employee_id,
        e.employee_code,
        e.first_name,
        e.last_name,
        CONCAT(e.first_name, ' ', e.last_name) AS full_name,
        e.email,
        e.phone,
        e.gender,
        e.avatar_url,
        e.department_id,
        d.department_name,
        e.designation_id,
        des.designation_name,
        e.location_id,
        loc.location_name,
        loc.city,
        e.date_of_joining,
        e.employment_status,
        COALESCE(
          (SELECT a.status 
           FROM attendance a 
           WHERE a.employee_id = e.id 
             AND a.work_date = '2025-10-30'
           LIMIT 1),
          'Present'
        ) AS attendance_status
      FROM employees e
      JOIN companies c ON e.company_id = c.id
      JOIN departments d ON e.department_id = d.id
      JOIN designations des ON e.designation_id = des.id
      JOIN work_locations loc ON e.location_id = loc.id
      WHERE 1=1
    `;

    const params = [];

    if (department_id) {
      query += ` AND e.department_id = ?`;
      params.push(department_id);
    }
    if (designation_id) {
      query += ` AND e.designation_id = ?`;
      params.push(designation_id);
    }
    if (location_id) {
      query += ` AND e.location_id = ?`;
      params.push(location_id);
    }
    if (employment_status) {
      query += ` AND e.employment_status = ?`;
      params.push(employment_status);
    }
    if (search) {
      query += ` AND (e.first_name LIKE ? OR e.last_name LIKE ? OR e.email LIKE ? OR e.employee_code LIKE ?)`;
      const s = `%${search}%`;
      params.push(s, s, s, s);
    }

    query += ` ORDER BY e.id ASC`;

    const [rows] = await pool.execute(query, params);
    res.json({
      success: true,
      count: rows.length,
      data: rows
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/employees/:id - Comprehensive 360-degree Employee Profile
exports.getEmployeeById = async (req, res, next) => {
  try {
    const { id } = req.params;

    // 1. Basic Profile
    const [profiles] = await pool.execute(
      `SELECT * FROM vw_employee_profiles WHERE employee_id = ?`,
      [id]
    );

    if (profiles.length === 0) {
      return res.status(404).json({
        success: false,
        message: `Employee with ID ${id} not found.`
      });
    }

    const employee = profiles[0];

    // 2. Skills
    const [skills] = await pool.execute(
      `SELECT id, skill_name, skill_category, proficiency_level, years_of_experience 
       FROM employee_skills WHERE employee_id = ? ORDER BY proficiency_level DESC`,
      [id]
    );

    // 3. Certifications
    const [certifications] = await pool.execute(
      `SELECT id, certification_name, issuing_organization, issue_date, expiry_date, credential_id, credential_url 
       FROM employee_certifications WHERE employee_id = ? ORDER BY issue_date DESC`,
      [id]
    );

    // 4. Current Salary Structure & Components
    let salary = null;
    const [structures] = await pool.execute(
      `SELECT * FROM salary_structures WHERE employee_id = ? AND is_active = TRUE LIMIT 1`,
      [id]
    );

    if (structures.length > 0) {
      const structure = structures[0];
      const [components] = await pool.execute(
        `SELECT esc.id, esc.salary_component_id, sc.component_code, sc.component_name, 
                esc.component_type, esc.calculation_type, esc.rate_or_percentage, esc.calculated_amount
         FROM employee_salary_components esc
         JOIN salary_components sc ON esc.salary_component_id = sc.id
         WHERE esc.salary_structure_id = ?
         ORDER BY esc.component_type DESC, esc.id ASC`,
        [structure.id]
      );
      salary = {
        structure,
        components
      };
    }

    // 5. Leave Balances
    const [leaveBalances] = await pool.execute(
      `SELECT tfa.id, tfa.allocation_year, tot.id AS time_off_type_id, tot.type_code, tot.type_name, tot.is_paid,
              tfa.total_days, tfa.used_days, tfa.available_days
       FROM time_off_allocations tfa
       JOIN time_off_types tot ON tfa.time_off_type_id = tot.id
       WHERE tfa.employee_id = ? AND tfa.allocation_year = 2025`,
      [id]
    );

    // 6. Recent Attendance (Last 7 records)
    const [recentAttendance] = await pool.execute(
      `SELECT work_date, check_in_time, check_out_time, work_hours, extra_hours, status, notes
       FROM attendance
       WHERE employee_id = ?
       ORDER BY work_date DESC
       LIMIT 7`,
      [id]
    );

    res.json({
      success: true,
      data: {
        ...employee,
        skills,
        certifications,
        salary,
        leave_balances: leaveBalances,
        recent_attendance: recentAttendance
      }
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/employees - Create new employee
exports.createEmployee = async (req, res, next) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const {
      employee_code,
      first_name,
      last_name,
      email,
      phone,
      gender = 'Prefer Not to Say',
      date_of_birth,
      date_of_joining,
      company_id = 1,
      department_id,
      designation_id,
      location_id,
      manager_id,
      employment_type = 'Full-Time',
      employment_status = 'Active',
      avatar_url,
      bio,
      emergency_contact_name,
      emergency_contact_phone,
      blood_group
    } = req.body;

    if (!employee_code || !first_name || !last_name || !email || !phone || !date_of_joining || !department_id || !designation_id || !location_id) {
      await connection.rollback();
      return res.status(400).json({
        success: false,
        message: 'Missing required employee fields.'
      });
    }

    // 1. Insert Employee
    const [result] = await connection.execute(
      `INSERT INTO employees (
        employee_code, first_name, last_name, email, phone, gender, date_of_birth, date_of_joining,
        company_id, department_id, designation_id, location_id, manager_id,
        employment_type, employment_status, avatar_url, bio, emergency_contact_name, emergency_contact_phone, blood_group
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        employee_code, first_name, last_name, email, phone, gender, date_of_birth || null, date_of_joining,
        company_id, department_id, designation_id, location_id, manager_id || null,
        employment_type, employment_status, avatar_url || null, bio || null,
        emergency_contact_name || null, emergency_contact_phone || null, blood_group || null
      ]
    );

    const employeeId = result.insertId;

    // 2. Create Default User Credentials
    const defaultPasswordHash = '$2a$12$e8k8x3oY0tV5p7Gg0N1fwe8b1Z9L5.V7Fm3l3C7B2q4x8m1n9K4e.'; // Demo hash for Hrms@2025
    const loginId = employee_code.toLowerCase();

    await connection.execute(
      `INSERT INTO user_credentials (employee_id, login_id, password_hash, role, is_temporary_password)
       VALUES (?, ?, ?, 'Employee', TRUE)`,
      [employeeId, loginId, defaultPasswordHash]
    );

    // 3. Initialize Default Leave Allocations for the current year
    const currentYear = new Date().getFullYear();
    const [leaveTypes] = await connection.execute(`SELECT id, default_days_per_year FROM time_off_types WHERE is_active = TRUE`);
    
    for (const lt of leaveTypes) {
      await connection.execute(
        `INSERT INTO time_off_allocations (employee_id, time_off_type_id, allocation_year, total_days, used_days, available_days)
         VALUES (?, ?, ?, ?, 0.0, ?)`,
        [employeeId, lt.id, currentYear, lt.default_days_per_year, lt.default_days_per_year]
      );
    }

    await connection.commit();

    res.status(201).json({
      success: true,
      message: 'Employee created successfully.',
      data: {
        employee_id: employeeId,
        employee_code,
        full_name: `${first_name} ${last_name}`,
        email
      }
    });
  } catch (error) {
    await connection.rollback();
    next(error);
  } finally {
    connection.release();
  }
};

// PUT /api/employees/:id - Update employee
exports.updateEmployee = async (req, res, next) => {
  try {
    const { id } = req.params;
    const {
      first_name,
      last_name,
      email,
      phone,
      gender,
      date_of_birth,
      date_of_joining,
      department_id,
      designation_id,
      location_id,
      manager_id,
      employment_type,
      employment_status,
      avatar_url,
      bio,
      emergency_contact_name,
      emergency_contact_phone,
      blood_group
    } = req.body;

    const [result] = await pool.execute(
      `UPDATE employees SET
        first_name = COALESCE(?, first_name),
        last_name = COALESCE(?, last_name),
        email = COALESCE(?, email),
        phone = COALESCE(?, phone),
        gender = COALESCE(?, gender),
        date_of_birth = COALESCE(?, date_of_birth),
        date_of_joining = COALESCE(?, date_of_joining),
        department_id = COALESCE(?, department_id),
        designation_id = COALESCE(?, designation_id),
        location_id = COALESCE(?, location_id),
        manager_id = ?,
        employment_type = COALESCE(?, employment_type),
        employment_status = COALESCE(?, employment_status),
        avatar_url = COALESCE(?, avatar_url),
        bio = COALESCE(?, bio),
        emergency_contact_name = COALESCE(?, emergency_contact_name),
        emergency_contact_phone = COALESCE(?, emergency_contact_phone),
        blood_group = COALESCE(?, blood_group)
       WHERE id = ?`,
      [
        first_name, last_name, email, phone, gender, date_of_birth, date_of_joining,
        department_id, designation_id, location_id, manager_id !== undefined ? manager_id : null,
        employment_type, employment_status, avatar_url, bio,
        emergency_contact_name, emergency_contact_phone, blood_group,
        id
      ]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: `Employee with ID ${id} not found.`
      });
    }

    res.json({
      success: true,
      message: 'Employee updated successfully.'
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/employees/:id - Delete employee
exports.deleteEmployee = async (req, res, next) => {
  try {
    const { id } = req.params;
    const [result] = await pool.execute(`DELETE FROM employees WHERE id = ?`, [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: `Employee with ID ${id} not found.`
      });
    }

    res.json({
      success: true,
      message: 'Employee deleted successfully.'
    });
  } catch (error) {
    next(error);
  }
};

// SKILLS SUB-RESOURCE
exports.getEmployeeSkills = async (req, res, next) => {
  try {
    const { id } = req.params;
    const [skills] = await pool.execute(
      `SELECT * FROM employee_skills WHERE employee_id = ? ORDER BY proficiency_level DESC`,
      [id]
    );
    res.json({ success: true, count: skills.length, data: skills });
  } catch (error) {
    next(error);
  }
};

exports.addEmployeeSkill = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { skill_name, skill_category = 'Technical', proficiency_level = 'Intermediate', years_of_experience = 1.0 } = req.body;
    
    if (!skill_name) {
      return res.status(400).json({ success: false, message: 'Skill name is required.' });
    }

    const [result] = await pool.execute(
      `INSERT INTO employee_skills (employee_id, skill_name, skill_category, proficiency_level, years_of_experience)
       VALUES (?, ?, ?, ?, ?)`,
      [id, skill_name.trim(), skill_category, proficiency_level, years_of_experience]
    );

    res.status(201).json({
      success: true,
      message: 'Skill added successfully.',
      data: { id: result.insertId, skill_name, proficiency_level }
    });
  } catch (error) {
    next(error);
  }
};

exports.deleteEmployeeSkill = async (req, res, next) => {
  try {
    const { id, skillId } = req.params;
    const [result] = await pool.execute(
      `DELETE FROM employee_skills WHERE id = ? AND employee_id = ?`,
      [skillId, id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Skill not found.' });
    }
    res.json({ success: true, message: 'Skill deleted successfully.' });
  } catch (error) {
    next(error);
  }
};

// CERTIFICATIONS SUB-RESOURCE
exports.getEmployeeCertifications = async (req, res, next) => {
  try {
    const { id } = req.params;
    const [certs] = await pool.execute(
      `SELECT * FROM employee_certifications WHERE employee_id = ? ORDER BY issue_date DESC`,
      [id]
    );
    res.json({ success: true, count: certs.length, data: certs });
  } catch (error) {
    next(error);
  }
};

exports.addEmployeeCertification = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { certification_name, issuing_organization, issue_date, expiry_date, credential_id, credential_url } = req.body;

    if (!certification_name || !issuing_organization || !issue_date) {
      return res.status(400).json({ success: false, message: 'Certification name, organization and issue date are required.' });
    }

    const [result] = await pool.execute(
      `INSERT INTO employee_certifications (employee_id, certification_name, issuing_organization, issue_date, expiry_date, credential_id, credential_url)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [id, certification_name, issuing_organization, issue_date, expiry_date || null, credential_id || null, credential_url || null]
    );

    res.status(201).json({
      success: true,
      message: 'Certification added successfully.',
      data: { id: result.insertId, certification_name }
    });
  } catch (error) {
    next(error);
  }
};

exports.deleteEmployeeCertification = async (req, res, next) => {
  try {
    const { id, certId } = req.params;
    const [result] = await pool.execute(
      `DELETE FROM employee_certifications WHERE id = ? AND employee_id = ?`,
      [certId, id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Certification not found.' });
    }
    res.json({ success: true, message: 'Certification deleted successfully.' });
  } catch (error) {
    next(error);
  }
};
