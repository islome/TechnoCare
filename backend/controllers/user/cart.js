const pool = require("../../config/db");

exports.addProductToCart = async (req, res) => {
  try {
    const { user_id, product_id, quantity } = req.body;

    const existing = await pool.query(
      "SELECT * FROM carts WHERE user_id = $1 AND product_id = $2",
      [user_id, product_id]
    );
    let result;
    if (existing.rows.length > 0) {
      result = await pool.query(
        "UPDATE carts SET quantity = quantity + $1 WHERE user_id = $2 AND product_id = $3 RETURNING *",
        [quantity || 1, user_id, product_id]
      );
    } else {
      // Yangi yozuv qo‘shamiz
      result = await pool.query(
        "INSERT INTO carts (user_id, product_id, quantity) VALUES ($1, $2, $3) RETURNING *",
        [user_id, product_id, quantity || 1]
      );
    }
    res.status(201).json({ success: true, cart_item: result.rows[0] });
  } catch (err) {
    console.error("Error adding to cart:", err.message);
    res.status(500).json({ success: false, error: "Server error" });
  }
};

exports.getCartProducts = async (req, res) => {
  try {
    const { userId } = req.params;
    const userIdParsed = parseInt(userId, 10);

    if (isNaN(userIdParsed)) {
      return res
        .status(400)
        .json({ success: false, error: "Invalid userId parameter" });
    }

    const result = await pool.query(
      `
      SELECT c.id, c.quantity, p.id AS product_id, p.name, p.price,
             COALESCE(
               ARRAY_AGG(i.image_url) FILTER (WHERE i.image_url IS NOT NULL),
               ARRAY[]::VARCHAR[]
             ) AS images
      FROM carts c
      JOIN products p ON c.product_id = p.id
      LEFT JOIN images i ON p.id = i.product_id
      WHERE c.user_id = $1
      GROUP BY c.id, p.id
      `,
      [userIdParsed]
    );

    const host = `${req.protocol}://${req.get("host")}`;
    const cart = result.rows.map((row) => ({
      id: row.id,
      quantity: row.quantity,
      product_id: row.product_id,
      name: row.name,
      price: row.price,
      image:
        row.images.length > 0
          ? `${host}/${row.images[0].replace(/^\/+/, "")}`
          : null,
    }));

    res.json({ success: true, cart });
  } catch (err) {
    console.error("Error fetching cart:", err.message);
    res
      .status(500)
      .json({ success: false, error: "Server error: " + err.message });
  }
};

exports.cancelProductCart = async (req, res) => {
  try {
    const { userId, productId } = req.params;

    const result = await pool.query(
      "DELETE FROM carts WHERE user_id = $1 AND product_id = $2 RETURNING *",
      [userId, productId]
    );

    if (result.rows.length === 0) {
      return res
        .status(404)
        .json({ success: false, error: "Product not found in cart" });
    }

    res.json({ success: true, removed: result.rows[0] });
  } catch (err) {
    console.error("Error removing from cart:", err.message);
    res.status(500).json({ success: false, error: "Server error" });
  }
};

exports.decreaseProductCount = async (req, res) => {
  try {
    const { userId, productId } = req.params;

    // Avval cartdagi productni topamiz
    const existing = await pool.query(
      "SELECT * FROM carts WHERE user_id = $1 AND product_id = $2",
      [userId, productId]
    );

    if (existing.rows.length === 0) {
      return res
        .status(404)
        .json({ success: false, error: "Product not found in cart" });
    }

    const item = existing.rows[0];
    let result;

    if (item.quantity > 1) {
      // Agar quantity > 1 bo‘lsa → 1 taga kamaytiramiz
      result = await pool.query(
        "UPDATE carts SET quantity = quantity - 1 WHERE user_id = $1 AND product_id = $2 RETURNING *",
        [userId, productId]
      );
    } else {
      // Agar quantity = 1 bo‘lsa → yozuvni o‘chiramiz
      result = await pool.query(
        "DELETE FROM carts WHERE user_id = $1 AND product_id = $2 RETURNING *",
        [userId, productId]
      );
    }

    res.json({ success: true, updated: result.rows[0] });
  } catch (err) {
    console.error("Error decreasing cart item:", err.message);
    res.status(500).json({ success: false, error: "Server error" });
  }
};
