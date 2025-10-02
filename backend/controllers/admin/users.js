const pool = require("../../config/db");

exports.getAllUsers = async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM users WHERE role = 'user' ORDER BY registration_date DESC"
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
exports.getUserById = async (req, res) => {
  try {
    const { userId } = req.params;

    const result = await pool.query(
      "SELECT id, firstname, lastname, username, registration_date, user_image FROM users WHERE id = $1",
      [userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: "User not found" });
    }

    res.json({ success: true, user: result.rows[0] });
  } catch (err) {
    console.error("Error fetching user:", err.message);
    res.status(500).json({ success: false, error: "Server error" });
  }
};
exports.deleteUserById = async (req, res) => {
  try {
    const { userId } = req.params;

    if (req.user && Number(req.user.id) === Number(userId)) {
      return res
        .status(400)
        .json({ success: false, error: "You cannot delete your own account" });
    }

    const result = await pool.query(
      "DELETE FROM users WHERE id = $1 RETURNING *",
      [userId]
    );

    if (!result.rows || result.rows.length === 0) {
      return res.status(404).json({ success: false, error: "User not found" });
    }

    res.json({
      success: true,
      message: "User deleted successfully",
      user: result.rows[0], //
    });
  } catch (error) {
    console.error("Error deleting user:", error);
    res
      .status(500)
      .json({ success: false, error: "Server error while deleting user" });
  }
};
exports.getAllOrdersByUserId = async (req, res) => {
  try {
    const { userId } = req.params;

    const result = await pool.query(
      `
        SELECT 
          o.id,
          o.user_id,
          o.product_id,
          o.quantity,
          o.status,
          o.price,
          o.ordered_time,
          p.name AS product_name,
          COALESCE(
            (SELECT i.image_url 
             FROM images i 
             WHERE i.product_id = p.id 
             LIMIT 1),
            'no-image.png'
          ) AS image
        FROM orders o
        JOIN products p ON o.product_id = p.id
        WHERE o.user_id = $1
        AND o.status = 'processing'
      `,
      [userId]
    );

    res.json(result.rows);
  } catch (err) {
    console.error("Error fetching orders:", err.message);
    res.status(500).json({ error: err.message });
  }
};
