const pool = require("../../config/db");

exports.getUserProfile = async (req, res) => {
  try {
    const userResult = await pool.query("SELECT * FROM users WHERE id = $1", [
      req.user.id,
    ]);
    const bookedCount = await pool.query(
      "SELECT COUNT(*) FROM orders WHERE user_id = $1",
      [req.user.id]
    );
    const favCount = await pool.query(
      "SELECT COUNT(*) FROM favorites WHERE user_id = $1",
      [req.user.id]
    );
    res.json({
      ...userResult.rows[0],
      booked_products_count: bookedCount.rows[0].count,
      favorite_products_count: favCount.rows[0].count,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
exports.getOrdersByUserId = async (req, res) => {
  try {
    const { userId } = req.params;

    const result = await pool.query(
      `
        SELECT 
          o.id AS order_id,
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
        AND o.status = 'pending'
      `,
      [userId]
    );

    res.json(result.rows);
  } catch (err) {
    console.error("Error fetching orders:", err.message);
    res.status(500).json({ error: err.message });
  }
};
exports.deleteAllFavorites = async (req, res) => {
  try {
    const existing = await pool.query(
      "SELECT * FROM favorites WHERE user_id = $1",
      [req.user.id]
    );

    if (existing.rows.length === 0) {
      return res.status(404).json({ error: "Not found in favorites" });
    }

    await pool.query("DELETE FROM favorites WHERE user_id = $1", [req.user.id]);

    res.json({ message: "Removed all from favorites" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
exports.addFavorite = async (req, res) => {
  const { product_id } = req.body;
  try {
    const existing = await pool.query(
      "SELECT * FROM favorites WHERE user_id = $1 AND product_id = $2",
      [req.user.id, product_id]
    );
    if (existing.rows.length > 0) {
      return res.status(400).json({ error: "Already in favorites" });
    }
    const result = await pool.query(
      "INSERT INTO favorites (user_id, product_id) VALUES ($1, $2) RETURNING *",
      [req.user.id, product_id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
exports.removeFavorite = async (req, res) => {
  const { id } = req.params; // bu product_id sifatida ishlatiladi
  try {
    const existing = await pool.query(
      "SELECT * FROM favorites WHERE user_id = $1 AND product_id = $2",
      [req.user.id, id]
    );

    if (existing.rows.length === 0) {
      return res.status(404).json({ error: "Not found in favorites" });
    }

    await pool.query(
      "DELETE FROM favorites WHERE user_id = $1 AND product_id = $2",
      [req.user.id, id]
    );

    res.json({ message: "Removed from favorites" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
exports.checkFavorite = async (req, res) => {
  const productId = req.params.id;
  const userId = req.user.id;
  try {
    const result = await pool.query(
      "SELECT 1 FROM favorites WHERE user_id = $1 AND product_id = $2",
      [userId, productId]
    );
    res.json({ isFavorite: result.rows.length > 0 });
  } catch (err) {
    console.error("checkFavorite error:", err);
    res.status(500).json({ error: err.message });
  }
};
exports.getFavoritesByUserId = async (req, res) => {
  try {
    const { userId: userIdParam } = req.params;
    const userId = parseInt(userIdParam, 10);

    if (Number.isNaN(userId)) {
      return res.status(400).json({ error: "Invalid userId parameter" });
    }

    const result = await pool.query(
      `
      SELECT f.*, p.name AS product_name,
             COALESCE(
               ARRAY_AGG(i.image_url) FILTER (WHERE i.image_url IS NOT NULL),
               ARRAY[]::VARCHAR[]
             ) AS images
      FROM favorites f
      JOIN products p ON f.product_id = p.id
      LEFT JOIN images i ON p.id = i.product_id
      WHERE f.user_id = $1
      GROUP BY f.id, p.id
      `,
      [userId]
    );

    const host = `${req.protocol}://${req.get("host")}`;
    const rows = result.rows.map((r) => ({
      product_id: r.product_id,
      product_name: r.product_name,
      image:
        r.images.length > 0
          ? `${host}/${r.images[0].replace(/^\/+/, "")}`
          : null,
    }));

    res.json(rows);
  } catch (err) {
    console.error("getFavoritesByUserId error:", err);
    res.status(500).json({ error: "Server error: " + err.message });
  }
};
exports.updateAllOrdersToProcessing = async (req, res) => {
  try {
    const pendingOrders = await pool.query(
      `SELECT * FROM orders WHERE user_id = $1 AND status = 'pending'`,
      [req.user.id]
    );

    if (pendingOrders.rows.length === 0) {
      return res.status(404).json({ error: "Jarayondagi buyurtmalar yo`q" });
    }

    // Ularni processingga o'tkazish
    const updated = await pool.query(
      `UPDATE orders 
       SET status = 'processing'
       WHERE user_id = $1 AND status = 'pending'
       RETURNING *`,
      [req.user.id]
    );

    res.json({
      message: "All pending orders moved to processing",
      orders: updated.rows,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};
exports.getPaidOrdersByUserId = async (req, res) => {
  try {
    // frontdan kelayotgan param nomi: userId
    const userId = req.user?.id;

    if (!userId) {
      return res
        .status(401)
        .json({ error: "Unauthorized: No user ID in token" });
    }

    const result = await pool.query(
      `
      SELECT
        o.id,                -- front tarafda order.id deb ishlatasiz
        o.user_id,
        o.product_id,
        o.quantity,
        o.status,
        o.price,
        o.ordered_time,
        p.name AS product_name,
        COALESCE(
          (SELECT i.image_url FROM images i WHERE i.product_id = p.id LIMIT 1),
          'no-image.png'
        ) AS image
      FROM orders o
      LEFT JOIN products p ON p.id = o.product_id
      WHERE o.user_id = $1
        AND o.status = 'paid'
      ORDER BY o.ordered_time DESC
      `,
      [userId]
    );

    // Frontending `setOrders(data.orders || [])` ishlatganligi uchun shu formatda yuboramiz
    res.json({ orders: result.rows });
  } catch (err) {
    console.error("Error in getPaidOrdersByUserId:", err);
    res.status(500).json({ error: err.message });
  }
};
