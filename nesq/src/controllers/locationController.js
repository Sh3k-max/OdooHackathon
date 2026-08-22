const { pool } = require('../config/db');

// GET /api/work-locations
exports.getAllLocations = async (req, res, next) => {
  try {
    const [rows] = await pool.execute(`
      SELECT 
        loc.id,
        loc.company_id,
        c.company_name,
        loc.location_code,
        loc.location_name,
        loc.address_line1,
        loc.address_line2,
        loc.city,
        loc.state,
        loc.country,
        loc.postal_code,
        loc.is_active,
        COUNT(e.id) AS total_employees
      FROM work_locations loc
      JOIN companies c ON loc.company_id = c.id
      LEFT JOIN employees e ON loc.id = e.location_id
      GROUP BY loc.id, loc.company_id, c.company_name, loc.location_code, loc.location_name, loc.address_line1, loc.address_line2, loc.city, loc.state, loc.country, loc.postal_code, loc.is_active
      ORDER BY loc.id ASC
    `);

    res.json({ success: true, count: rows.length, data: rows });
  } catch (error) {
    next(error);
  }
};

// GET /api/work-locations/:id
exports.getLocationById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const [rows] = await pool.execute(`
      SELECT loc.*, c.company_name
      FROM work_locations loc
      JOIN companies c ON loc.company_id = c.id
      WHERE loc.id = ?
    `, [id]);

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Work location not found.' });
    }

    res.json({ success: true, data: rows[0] });
  } catch (error) {
    next(error);
  }
};
