const { pool } = require('../config/db');

// GET /api/designations
exports.getAllDesignations = async (req, res, next) => {
  try {
    const { department_id } = req.query;
    let query = `
      SELECT 
        des.id,
        des.department_id,
        d.department_name,
        des.designation_code,
        des.designation_name,
        des.description,
        des.is_active,
        COUNT(e.id) AS total_employees
      FROM designations des
      JOIN departments d ON des.department_id = d.id
      LEFT JOIN employees e ON des.id = e.designation_id
      WHERE 1=1
    `;
    const params = [];

    if (department_id) {
      query += ` AND des.department_id = ?`;
      params.push(department_id);
    }

    query += ` GROUP BY des.id, des.department_id, d.department_name, des.designation_code, des.designation_name, des.description, des.is_active ORDER BY des.id ASC`;

    const [rows] = await pool.execute(query, params);
    res.json({ success: true, count: rows.length, data: rows });
  } catch (error) {
    next(error);
  }
};

// GET /api/designations/:id
exports.getDesignationById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const [rows] = await pool.execute(`
      SELECT des.*, d.department_name
      FROM designations des
      JOIN departments d ON des.department_id = d.id
      WHERE des.id = ?
    `, [id]);

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Designation not found.' });
    }

    res.json({ success: true, data: rows[0] });
  } catch (error) {
    next(error);
  }
};
