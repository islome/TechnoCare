const pool = require("../config/db");

exports.getAllorders = async (req, res) => {
  try {
    const result = await pool.query(`
        SELECT o.*, u.username as username, p.name as product_name, p.images[1] as image
        FROM orders o
        JOIN users u ON o.user_id = u.id
        JOIN products p ON o.product_id = p.id
      `);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.createOrder = async (req, res) => {
  const { product_id, quantity = 1 } = req.body;

  const productRes = await pool.query(
    `SELECT price FROM products WHERE id = $1`,
    [product_id]
  );

  if (productRes.rows.length === 0) {
    return res.status(404).json({ error: "Product not found" });
  }

  const price = productRes.rows[0].price;
  const total_price = price * quantity;
  try {
    const result = await pool.query(
      `INSERT INTO orders (user_id, product_id, ordered_time, status, price, quantity)
       VALUES ($1, $2, NOW(), $3, $4, $5)
       RETURNING *`,
      [req.user.id, product_id, "pending", total_price, quantity]
    );

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

exports.approveOrder = async (req, res) => {
  const { id } = req.params;

  try {
    // Admin buyurtmani ko'radi
    const orderRes = await pool.query(
      `SELECT * FROM orders WHERE id = $1 AND status = 'processing'`,
      [id]
    );

    if (orderRes.rows.length === 0) {
      return res.status(404).json({ error: "Processing order not found" });
    }

    const result = await pool.query(
      `UPDATE orders SET status = 'paid' WHERE id = $1 RETURNING *`,
      [id]
    );

    res.json({ message: "Order approved successfully", order: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

exports.getOrdersByUserId = async (req, res) => {
  try {
    const { userId } = req.params;
    const result = await pool.query(
      `
        SELECT o.*, p.name AS product_name, p.images[1] AS image
        FROM orders o
        JOIN products p ON o.product_id = p.id
        WHERE o.user_id = $1
      `,
      [userId]
    );
    res.json(result.rows);
  } catch (err) {
    console.error("Error fetching orders:", err.message);
    res.status(500).json({ error: err.message });
  }
};

exports.deleteOrder = async (req, res) => {
  const { order_id } = req.params;

  try {
    // Faqat o'zining buyurtmasini o'chira olishi uchun
    const orderRes = await pool.query(
      `SELECT * FROM orders WHERE id = $1 AND user_id = $2`,
      [order_id, req.user.id]
    );

    if (orderRes.rows.length === 0) {
      return res.status(404).json({ error: "Order not found or not yours" });
    }

    await pool.query(`DELETE FROM orders WHERE id = $1 AND user_id = $2`, [
      order_id,
      req.user.id,
    ]);

    res.json({ message: "Order deleted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};
