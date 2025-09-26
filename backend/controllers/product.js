const pool = require("../config/db");

exports.getAllProducts = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT p.id, p.name, p.year, p.description, p.price, p.status,
             COALESCE(
               ARRAY_AGG(i.image_url) FILTER (WHERE i.image_url IS NOT NULL),
               ARRAY[]::VARCHAR[]
             ) AS images
      FROM products p
      LEFT JOIN images i ON p.id = i.product_id
      GROUP BY p.id
    `);
    res.json(result.rows);
  } catch (error) {
    console.error("Error fetching products:", error);
    res.status(500).json({ error: "Server error" });
  }
};

exports.getSingleProduct = async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query("SELECT * FROM products WHERE id = $1", [
      id,
    ]);
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
