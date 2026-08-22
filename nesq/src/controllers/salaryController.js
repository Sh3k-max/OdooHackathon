const { pool } = require('../config/db');

// GET /api/salary/components - List salary components
exports.getSalaryComponents = async (req, res, next) => {
  try {
    const [rows] = await pool.execute(`SELECT * FROM salary_components WHERE is_active = TRUE ORDER BY id ASC`);
    res.json({ success: true, count: rows.length, data: rows });
  } catch (error) {
    next(error);
  }
};

// GET /api/salary/structures - List salary structures
exports.getSalaryStructures = async (req, res, next) => {
  try {
    const { employee_id, is_active } = req.query;

    let query = `
      SELECT 
        ss.id,
        ss.employee_id,
        e.employee_code,
        CONCAT(e.first_name, ' ', e.last_name) AS employee_name,
        d.department_name,
        des.designation_name,
        ss.structure_name,
        ss.monthly_gross_wage,
        ss.yearly_gross_wage,
        ss.monthly_deductions,
        ss.monthly_net_wage,
        ss.currency,
        ss.effective_from,
        ss.effective_to,
        ss.is_active
      FROM salary_structures ss
      JOIN employees e ON ss.employee_id = e.id
      JOIN departments d ON e.department_id = d.id
      JOIN designations des ON e.designation_id = des.id
      WHERE 1=1
    `;
    const params = [];

    if (employee_id) {
      query += ` AND ss.employee_id = ?`;
      params.push(employee_id);
    }
    if (is_active !== undefined) {
      query += ` AND ss.is_active = ?`;
      params.push(is_active === 'true' || is_active === '1' ? 1 : 0);
    }

    query += ` ORDER BY ss.employee_id ASC, ss.effective_from DESC`;

    const [rows] = await pool.execute(query, params);
    res.json({ success: true, count: rows.length, data: rows });
  } catch (error) {
    next(error);
  }
};

// POST /api/salary/structures - Create or update employee salary structure with automatic statutory component calculations
exports.createSalaryStructure = async (req, res, next) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const { employee_id, monthly_gross_wage, effective_from = new Date().toISOString().slice(0, 10) } = req.body;

    if (!employee_id || !monthly_gross_wage) {
      await connection.rollback();
      return res.status(400).json({ success: false, message: 'Employee ID and monthly gross wage are required.' });
    }

    const gross = parseFloat(monthly_gross_wage);
    const yearlyGross = parseFloat((gross * 12).toFixed(2));

    // Calculate components according to statutory model
    // 1. Basic (50%)
    const basic = parseFloat((gross * 0.50).toFixed(2));
    // 2. HRA (40% of Basic = 20% of CTC)
    const hra = parseFloat((basic * 0.40).toFixed(2));
    // 3. Special Allowance (25%)
    const specAllow = parseFloat((gross * 0.25).toFixed(2));
    // 4. Performance Bonus (5%)
    const bonus = parseFloat((gross * 0.05).toFixed(2));
    // 5. PF (12% of Basic = 6% of CTC)
    const pf = parseFloat((basic * 0.12).toFixed(2));
    // 6. Professional Tax (₹200 flat)
    const ptax = 200.00;

    const totalDeductions = parseFloat((pf + ptax).toFixed(2));
    const netWage = parseFloat((gross - totalDeductions).toFixed(2));

    // Deactivate previous structures for this employee
    await connection.execute(
      `UPDATE salary_structures SET is_active = FALSE WHERE employee_id = ?`,
      [employee_id]
    );

    // Insert new structure
    const structureName = `Standard CTC Structure - EMP${String(employee_id).padStart(3, '0')}`;
    const [structResult] = await connection.execute(
      `INSERT INTO salary_structures (
        employee_id, structure_name, monthly_gross_wage, yearly_gross_wage,
        monthly_deductions, monthly_net_wage, currency, effective_from, is_active
      ) VALUES (?, ?, ?, ?, ?, ?, 'INR', ?, TRUE)`,
      [employee_id, structureName, gross, yearlyGross, totalDeductions, netWage, effective_from]
    );

    const structureId = structResult.insertId;

    // Insert 6 components
    const components = [
      [structureId, 1, 'Earning', 'Percentage', 50.00, basic],
      [structureId, 2, 'Earning', 'Percentage', 40.00, hra],
      [structureId, 3, 'Earning', 'Fixed', 25.00, specAllow],
      [structureId, 4, 'Earning', 'Fixed', 5.00, bonus],
      [structureId, 5, 'Deduction', 'Percentage', 12.00, pf],
      [structureId, 6, 'Deduction', 'Fixed', 200.00, ptax]
    ];

    for (const comp of components) {
      await connection.execute(
        `INSERT INTO employee_salary_components (
          salary_structure_id, salary_component_id, component_type, calculation_type, rate_or_percentage, calculated_amount
        ) VALUES (?, ?, ?, ?, ?, ?)`,
        comp
      );
    }

    await connection.commit();

    res.status(201).json({
      success: true,
      message: 'Salary structure and itemized components created successfully.',
      data: {
        structure_id: structureId,
        employee_id,
        monthly_gross_wage: gross,
        monthly_deductions: totalDeductions,
        monthly_net_wage: netWage
      }
    });
  } catch (error) {
    await connection.rollback();
    next(error);
  } finally {
    connection.release();
  }
};
