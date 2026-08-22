const { pool } = require('../config/db');

// GET /api/attendance - Daily attendance logs with filtering
exports.getAllAttendance = async (req, res, next) => {
  try {
    const { employee_id, department_id, work_date, start_date, end_date, status } = req.query;

    let query = `
      SELECT 
        a.id,
        a.employee_id,
        e.employee_code,
        CONCAT(e.first_name, ' ', e.last_name) AS employee_name,
        d.department_name,
        a.work_date,
        a.check_in_time,
        a.check_out_time,
        a.work_hours,
        a.extra_hours,
        a.status,
        a.notes
      FROM attendance a
      JOIN employees e ON a.employee_id = e.id
      JOIN departments d ON e.department_id = d.id
      WHERE 1=1
    `;
    const params = [];

    if (employee_id) {
      query += ` AND a.employee_id = ?`;
      params.push(employee_id);
    }
    if (department_id) {
      query += ` AND e.department_id = ?`;
      params.push(department_id);
    }
    if (work_date) {
      query += ` AND a.work_date = ?`;
      params.push(work_date);
    }
    if (start_date && end_date) {
      query += ` AND a.work_date BETWEEN ? AND ?`;
      params.push(start_date, end_date);
    }
    if (status) {
      query += ` AND a.status = ?`;
      params.push(status);
    }

    query += ` ORDER BY a.work_date DESC, a.employee_id ASC`;

    const [rows] = await pool.execute(query, params);
    res.json({ success: true, count: rows.length, data: rows });
  } catch (error) {
    next(error);
  }
};

// GET /api/attendance/summary - Monthly summary metrics
exports.getAttendanceSummary = async (req, res, next) => {
  try {
    const { year = 2025, month = 10, employee_id } = req.query;

    let query = `
      SELECT * FROM vw_attendance_summary
      WHERE attendance_year = ? AND attendance_month = ?
    `;
    const params = [year, month];

    if (employee_id) {
      query += ` AND employee_id = ?`;
      params.push(employee_id);
    }

    query += ` ORDER BY employee_id ASC`;

    const [rows] = await pool.execute(query, params);
    res.json({ success: true, count: rows.length, data: rows });
  } catch (error) {
    next(error);
  }
};

// POST /api/attendance/check-in - Employee daily check-in
exports.checkIn = async (req, res, next) => {
  try {
    const { employee_id, notes } = req.body;

    if (!employee_id) {
      return res.status(400).json({ success: false, message: 'Employee ID is required.' });
    }

    const today = new Date().toISOString().slice(0, 10);
    const currentTime = new Date().toTimeString().slice(0, 8);

    const [result] = await pool.execute(
      `INSERT INTO attendance (employee_id, work_date, check_in_time, status, notes)
       VALUES (?, ?, ?, 'Present', ?)
       ON DUPLICATE KEY UPDATE check_in_time = VALUES(check_in_time), status = 'Present'`,
      [employee_id, today, currentTime, notes || 'Web Check-in']
    );

    res.status(201).json({
      success: true,
      message: 'Check-in recorded successfully.',
      data: {
        employee_id,
        work_date: today,
        check_in_time: currentTime,
        status: 'Present'
      }
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/attendance/check-out - Employee daily check-out
exports.checkOut = async (req, res, next) => {
  try {
    const { employee_id, notes } = req.body;

    if (!employee_id) {
      return res.status(400).json({ success: false, message: 'Employee ID is required.' });
    }

    const today = new Date().toISOString().slice(0, 10);
    const currentTime = new Date().toTimeString().slice(0, 8);

    // Get existing check-in record
    const [existing] = await pool.execute(
      `SELECT * FROM attendance WHERE employee_id = ? AND work_date = ?`,
      [employee_id, today]
    );

    if (existing.length === 0 || !existing[0].check_in_time) {
      return res.status(400).json({
        success: false,
        message: 'No check-in record found for today. Please check in first.'
      });
    }

    const checkIn = existing[0].check_in_time;
    // Calculate hours difference
    const [cinH, cinM, cinS] = checkIn.split(':').map(Number);
    const [coutH, coutM, coutS] = currentTime.split(':').map(Number);

    const diffMinutes = (coutH * 60 + coutM) - (cinH * 60 + cinM);
    const workHours = Math.max(0, parseFloat((diffMinutes / 60.0).toFixed(2)));
    const extraHours = workHours > 8.0 ? parseFloat((workHours - 8.0).toFixed(2)) : 0.0;

    await pool.execute(
      `UPDATE attendance 
       SET check_out_time = ?, work_hours = ?, extra_hours = ?, notes = COALESCE(?, notes)
       WHERE employee_id = ? AND work_date = ?`,
      [currentTime, workHours, extraHours, notes || null, employee_id, today]
    );

    res.json({
      success: true,
      message: 'Check-out recorded successfully.',
      data: {
        employee_id,
        work_date: today,
        check_out_time: currentTime,
        work_hours: workHours,
        extra_hours: extraHours
      }
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/attendance/mark - Admin manual attendance update
exports.markAttendance = async (req, res, next) => {
  try {
    const { employee_id, work_date, check_in_time, check_out_time, work_hours, extra_hours, status, notes } = req.body;

    if (!employee_id || !work_date || !status) {
      return res.status(400).json({ success: false, message: 'Employee ID, work date, and status are required.' });
    }

    const [result] = await pool.execute(
      `INSERT INTO attendance (employee_id, work_date, check_in_time, check_out_time, work_hours, extra_hours, status, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE 
         check_in_time = VALUES(check_in_time),
         check_out_time = VALUES(check_out_time),
         work_hours = VALUES(work_hours),
         extra_hours = VALUES(extra_hours),
         status = VALUES(status),
         notes = VALUES(notes)`,
      [
        employee_id, work_date, check_in_time || null, check_out_time || null,
        work_hours || 0.00, extra_hours || 0.00, status, notes || null
      ]
    );

    res.json({
      success: true,
      message: 'Attendance record updated successfully.'
    });
  } catch (error) {
    next(error);
  }
};
