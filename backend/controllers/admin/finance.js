const pool = require("../../config/db");

exports.getFinancialSummary = async (req, res) => {
  try {
    // Weekly income (last 7 days)
    const weekly = await pool.query(`
        SELECT p.name as product_name, SUM(o.price) as total
        FROM orders o
        JOIN products p ON o.product_id = p.id
        WHERE o.status = 'paid' AND o.ordered_time >= CURRENT_DATE - INTERVAL '7 days'
        GROUP BY p.name
      `);

    // Monthly income (last 30 days)
    const monthly = await pool.query(`
        SELECT p.name as product_name, SUM(o.price) as total
        FROM orders o
        JOIN products p ON o.product_id = p.id
        WHERE o.status = 'paid' AND o.ordered_time >= CURRENT_DATE - INTERVAL '30 days'
        GROUP BY p.name
      `);

    res.json({ weekly: weekly.rows, monthly: monthly.rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
