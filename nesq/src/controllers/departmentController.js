const { pool } = require('../config/db');

// GET /api/departments
exports.getAllDepartments = async (req, res, next) => {
  try {
    const [rows] = await pool.execute(`
      SELECT 
        d.id,
        d.company_id,
        c.company_name,
        d.department_code,
        d.department_name,
        d.description,
        d.is_active,
        COUNT(e.id) AS total_employees
      FROM departments d
      JOIN companies c ON d.company_id = c.id
      LEFT JOIN employees e ON d.id = e.department_id
      GROUP BY d.id, d.company_id, c.company_name, d.department_code, d.department_name, d.description, d.is_active
      ORDER BY d.id ASC
    `);

    res.json({
      success: true,
      count: rows.length,
      data: rows
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/departments/:id
exports.getDepartmentById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const [rows] = await pool.execute(`
      SELECT d.*, c.company_name 
      FROM departments d
      JOIN companies c ON d.company_id = c.id
      WHERE d.id = ?
    `, [id]);

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Department not found.' });
    }

    res.json({ success: true, data: rows[0] });
  } catch (error) {
    next(error);
  }
};
