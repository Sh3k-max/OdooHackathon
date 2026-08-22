const { pool } = require('../config/db');

// GET /api/time-off/types - List leave policy types
exports.getTimeOffTypes = async (req, res, next) => {
  try {
    const [rows] = await pool.execute(`SELECT * FROM time_off_types WHERE is_active = TRUE ORDER BY id ASC`);
    res.json({ success: true, count: rows.length, data: rows });
  } catch (error) {
    next(error);
  }
};

// GET /api/time-off/allocations - List allocations
exports.getTimeOffAllocations = async (req, res, next) => {
  try {
    const { employee_id, year = 2025 } = req.query;
    let query = `SELECT * FROM vw_leave_balances WHERE allocation_year = ?`;
    const params = [year];

    if (employee_id) {
      query += ` AND employee_id = ?`;
      params.push(employee_id);
    }

    query += ` ORDER BY employee_id ASC, time_off_type_id ASC`;

    const [rows] = await pool.execute(query, params);
    res.json({ success: true, count: rows.length, data: rows });
  } catch (error) {
    next(error);
  }
};

// GET /api/time-off/requests - List leave requests
exports.getTimeOffRequests = async (req, res, next) => {
  try {
    const { employee_id, status, department_id } = req.query;

    let query = `
      SELECT 
        tor.id,
        tor.employee_id,
        e.employee_code,
        CONCAT(e.first_name, ' ', e.last_name) AS employee_name,
        d.department_name,
        tor.time_off_type_id,
        tot.type_name,
        tot.is_paid,
        tor.start_date,
        tor.end_date,
        tor.number_of_days,
        tor.reason,
        tor.status,
        tor.approver_id,
        CONCAT(m.first_name, ' ', m.last_name) AS approver_name,
        tor.approval_notes,
        tor.approved_at,
        tor.attachment_url,
        tor.created_at
      FROM time_off_requests tor
      JOIN employees e ON tor.employee_id = e.id
      JOIN departments d ON e.department_id = d.id
      JOIN time_off_types tot ON tor.time_off_type_id = tot.id
      LEFT JOIN employees m ON tor.approver_id = m.id
      WHERE 1=1
    `;
    const params = [];

    if (employee_id) {
      query += ` AND tor.employee_id = ?`;
      params.push(employee_id);
    }
    if (status) {
      query += ` AND tor.status = ?`;
      params.push(status);
    }
    if (department_id) {
      query += ` AND e.department_id = ?`;
      params.push(department_id);
    }

    query += ` ORDER BY tor.created_at DESC`;

    const [rows] = await pool.execute(query, params);
    res.json({ success: true, count: rows.length, data: rows });
  } catch (error) {
    next(error);
  }
};

// POST /api/time-off/requests - Submit leave request
exports.createTimeOffRequest = async (req, res, next) => {
  try {
    const { employee_id, time_off_type_id, start_date, end_date, number_of_days, reason, attachment_url } = req.body;

    if (!employee_id || !time_off_type_id || !start_date || !end_date || !number_of_days || !reason) {
      return res.status(400).json({ success: false, message: 'Missing required leave request fields.' });
    }

    const [result] = await pool.execute(
      `INSERT INTO time_off_requests (employee_id, time_off_type_id, start_date, end_date, number_of_days, reason, status, attachment_url)
       VALUES (?, ?, ?, ?, ?, ?, 'Pending', ?)`,
      [employee_id, time_off_type_id, start_date, end_date, number_of_days, reason, attachment_url || null]
    );

    res.status(201).json({
      success: true,
      message: 'Time-off request submitted successfully.',
      data: {
        id: result.insertId,
        employee_id,
        status: 'Pending'
      }
    });
  } catch (error) {
    next(error);
  }
};

// PUT /api/time-off/requests/:id/approve - Approve leave request
exports.approveTimeOffRequest = async (req, res, next) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const { id } = req.params;
    const { approver_id = 1, approval_notes } = req.body;

    // Get the request details
    const [requests] = await connection.execute(
      `SELECT * FROM time_off_requests WHERE id = ? FOR UPDATE`,
      [id]
    );

    if (requests.length === 0) {
      await connection.rollback();
      return res.status(404).json({ success: false, message: 'Time-off request not found.' });
    }

    const request = requests[0];
    if (request.status === 'Approved') {
      await connection.rollback();
      return res.status(400).json({ success: false, message: 'Request is already approved.' });
    }

    // 1. Update request status
    await connection.execute(
      `UPDATE time_off_requests 
       SET status = 'Approved', approver_id = ?, approval_notes = ?, approved_at = NOW() 
       WHERE id = ?`,
      [approver_id, approval_notes || 'Approved', id]
    );

    // 2. Deduct from allocation balance
    const reqYear = new Date(request.start_date).getFullYear();
    await connection.execute(
      `UPDATE time_off_allocations 
       SET used_days = used_days + ?,
           available_days = total_days - (used_days + ?)
       WHERE employee_id = ? AND time_off_type_id = ? AND allocation_year = ?`,
      [request.number_of_days, request.number_of_days, request.employee_id, request.time_off_type_id, reqYear]
    );

    await connection.commit();

    res.json({
      success: true,
      message: 'Time-off request approved and balance updated.'
    });
  } catch (error) {
    await connection.rollback();
    next(error);
  } finally {
    connection.release();
  }
};

// PUT /api/time-off/requests/:id/reject - Reject leave request
exports.rejectTimeOffRequest = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { approver_id = 1, approval_notes } = req.body;

    const [result] = await pool.execute(
      `UPDATE time_off_requests 
       SET status = 'Rejected', approver_id = ?, approval_notes = ?, approved_at = NOW() 
       WHERE id = ?`,
      [approver_id, approval_notes || 'Rejected', id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Time-off request not found.' });
    }

    res.json({
      success: true,
      message: 'Time-off request marked as rejected.'
    });
  } catch (error) {
    next(error);
  }
};
