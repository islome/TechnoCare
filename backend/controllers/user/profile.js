const pool = require("../../config/db");

exports.updateProfile = async (req, res) => {
  const { firstname, lastname, username, password } = req.body;
  const user_image = req.file ? req.file.filename : null;

  try {
    // Validate required fields
    if (!firstname || !lastname || !username) {
      return res
        .status(400)
        .json({ error: "First name, last name, and username are required" });
    }

    // Prepare query parameters
    const queryParams = [
      firstname,
      lastname,
      username,
      password || null, // If no password provided, keep existing
      user_image || null, // If no new image, keep existing
      req.user.id,
    ];

    // Update user in database
    const result = await pool.query(
      `
      UPDATE users 
      SET 
        firstname = $1,
        lastname = $2,
        username = $3,
        password = COALESCE($4, password),
        user_image = COALESCE($5, user_image)
      WHERE id = $6
      RETURNING *
      `,
      queryParams
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error("Update profile error:", err);
    res.status(500).json({ error: "Server error: " + err.message });
  }
};
exports.getUserProfile = async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT id, firstname, lastname, username, user_image FROM users WHERE id=$1",
      [req.user.id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
