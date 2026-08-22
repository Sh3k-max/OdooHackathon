const { pool } = require('../config/db');

// GET /api/payroll - List monthly payroll records
exports.getAllPayrollRuns = async (req, res, next) => {
  try {
    const { month = 10, year = 2025, employee_id, department_id, payment_status } = req.query;

    let query = `
      SELECT 
        pr.id AS payroll_id,
        pr.employee_id,
        e.employee_code,
        CONCAT(e.first_name, ' ', e.last_name) AS employee_name,
        e.email AS employee_email,
        d.department_name,
        des.designation_name,
        pr.pay_month,
        pr.pay_year,
        pr.total_working_days,
        pr.payable_days,
        pr.gross_salary,
        pr.total_deductions,
        pr.net_salary,
        pr.payment_status,
        pr.payment_method,
        pr.payment_date,
        pr.remarks
      FROM payroll_runs pr
      JOIN employees e ON pr.employee_id = e.id
      JOIN departments d ON e.department_id = d.id
      JOIN designations des ON e.designation_id = des.id
      WHERE pr.pay_month = ? AND pr.pay_year = ?
    `;
    const params = [month, year];

    if (employee_id) {
      query += ` AND pr.employee_id = ?`;
      params.push(employee_id);
    }
    if (department_id) {
      query += ` AND e.department_id = ?`;
      params.push(department_id);
    }
    if (payment_status) {
      query += ` AND pr.payment_status = ?`;
      params.push(payment_status);
    }

    query += ` ORDER BY pr.employee_id ASC`;

    const [rows] = await pool.execute(query, params);
    res.json({ success: true, count: rows.length, data: rows });
  } catch (error) {
    next(error);
  }
};

// GET /api/payroll/summary - Payroll summary metrics for dashboard
exports.getPayrollSummary = async (req, res, next) => {
  try {
    const { month = 10, year = 2025 } = req.query;

    const [rows] = await pool.execute(`
      SELECT 
        pay_month,
        pay_year,
        COUNT(id) AS total_employees_paid,
        ROUND(SUM(gross_salary), 2) AS total_gross_disbursed,
        ROUND(SUM(total_deductions), 2) AS total_deductions_retained,
        ROUND(SUM(net_salary), 2) AS total_net_disbursed
      FROM payroll_runs
      WHERE pay_month = ? AND pay_year = ?
      GROUP BY pay_month, pay_year
    `, [month, year]);

    if (rows.length === 0) {
      return res.json({
        success: true,
        data: {
          pay_month: parseInt(month, 10),
          pay_year: parseInt(year, 10),
          total_employees_paid: 0,
          total_gross_disbursed: 0.00,
          total_deductions_retained: 0.00,
          total_net_disbursed: 0.00
        }
      });
    }

    res.json({ success: true, data: rows[0] });
  } catch (error) {
    next(error);
  }
};

// GET /api/payroll/:id - Get individual payslip details
exports.getPayrollById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const [payrolls] = await pool.execute(
      `SELECT pr.*, e.employee_code, CONCAT(e.first_name, ' ', e.last_name) AS employee_name,
              e.email, e.date_of_joining, d.department_name, des.designation_name,
              loc.location_name, loc.city, c.company_name, c.tax_id AS company_tax_id
       FROM payroll_runs pr
       JOIN employees e ON pr.employee_id = e.id
       JOIN departments d ON e.department_id = d.id
       JOIN designations des ON e.designation_id = des.id
       JOIN work_locations loc ON e.location_id = loc.id
       JOIN companies c ON e.company_id = c.id
       WHERE pr.id = ?`,
      [id]
    );

    if (payrolls.length === 0) {
      return res.status(404).json({ success: false, message: 'Payroll record not found.' });
    }

    const payslip = payrolls[0];

    // Fetch component breakdown for this structure
    const [components] = await pool.execute(
      `SELECT esc.id, sc.component_code, sc.component_name, esc.component_type, 
              esc.calculation_type, esc.rate_or_percentage, esc.calculated_amount
       FROM employee_salary_components esc
       JOIN salary_components sc ON esc.salary_component_id = sc.id
       WHERE esc.salary_structure_id = ?
       ORDER BY esc.component_type DESC, esc.id ASC`,
      [payslip.salary_structure_id]
    );

    res.json({
      success: true,
      data: {
        payslip,
        earnings: components.filter(c => c.component_type === 'Earning'),
        deductions: components.filter(c => c.component_type === 'Deduction')
      }
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/payroll/generate - Generate payroll run for active employees
exports.generateMonthlyPayroll = async (req, res, next) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const { pay_month, pay_year, payment_method = 'Bank Transfer', payment_date = new Date().toISOString().slice(0, 10) } = req.body;

    if (!pay_month || !pay_year) {
      await connection.rollback();
      return res.status(400).json({ success: false, message: 'Pay month and pay year are required.' });
    }

    // Get all active employees and their active salary structures
    const [structures] = await connection.execute(`
      SELECT ss.id AS salary_structure_id, ss.employee_id, ss.monthly_gross_wage, ss.monthly_deductions, ss.monthly_net_wage
      FROM salary_structures ss
      JOIN employees e ON ss.employee_id = e.id
      WHERE ss.is_active = TRUE AND e.employment_status IN ('Active', 'Probation')
    `);

    let generatedCount = 0;
    for (const struct of structures) {
      await connection.execute(`
        INSERT INTO payroll_runs (
          employee_id, salary_structure_id, pay_month, pay_year, total_working_days, payable_days,
          gross_salary, total_deductions, net_salary, payment_status, payment_method, payment_date, remarks
        ) VALUES (?, ?, ?, ?, 30.0, 30.0, ?, ?, ?, 'Paid', ?, ?, 'Monthly Salary Payout')
        ON DUPLICATE KEY UPDATE 
          gross_salary = VALUES(gross_salary),
          total_deductions = VALUES(total_deductions),
          net_salary = VALUES(net_salary),
          payment_date = VALUES(payment_date)
      `, [
        struct.employee_id, struct.salary_structure_id, pay_month, pay_year,
        struct.monthly_gross_wage, struct.monthly_deductions, struct.monthly_net_wage,
        payment_method, payment_date
      ]);
      generatedCount++;
    }

    await connection.commit();

    res.status(201).json({
      success: true,
      message: `Monthly payroll processed successfully for ${generatedCount} employees.`,
      data: {
        pay_month,
        pay_year,
        total_processed: generatedCount
      }
    });
  } catch (error) {
    await connection.rollback();
    next(error);
  } finally {
    connection.release();
  }
};
