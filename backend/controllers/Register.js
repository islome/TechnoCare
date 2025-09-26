const pool = require("../config/db");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const fs = require("fs");
const path = require("path"); // Endi ishlatamiz
const checkInternetConnection = require("../utils/internetCheck");

exports.registerUser = async (req, res) => {
  const { firstname, lastname, username, password, role } = req.body;

  if (
    !firstname ||
    !lastname ||
    !username ||
    !password ||
    password.length < 4
  ) {
    return res.status(400).json({
      error: "All fields required; password must be at least 4 characters",
    });
  }

  if (role && role !== "user") {
    return res.status(403).json({ error: "Role cannot be set by user" });
  }

  const safeRole = "user"; // Default

  try {
    await checkInternetConnection();

    if (!req.file) {
      return res.status(400).json({ error: "User image is required" });
    }

    const allowedTypes = ["image/jpeg", "image/png", "image/gif"];
    if (!allowedTypes.includes(req.file.mimetype)) {
      fs.unlinkSync(req.file.path); // noto‘g‘ri faylni o‘chirib tashlaymiz
      return res.status(400).json({ error: "Invalid image type" });
    }

    // Fayl nomini xavfsiz yo‘l bilan olish
    const user_image = path.join("/uploads", req.file.filename);

    const existingUser = await pool.query(
      "SELECT id FROM users WHERE username = $1",
      [username]
    );

    if (existingUser.rows.length > 0) {
      fs.unlinkSync(req.file.path); // agar user mavjud bo‘lsa faylni ham o‘chir
      return res.status(409).json({ error: "Username already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const result = await pool.query(
      `INSERT INTO users (firstname, lastname, username, password, user_image, role)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, firstname, lastname, username, role, user_image, registration_date`,
      [firstname, lastname, username, hashedPassword, user_image, safeRole]
    );

    const user = result.rows[0];
    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    res.json({ token, user });
  } catch (err) {
    if (req.file) fs.unlinkSync(req.file.path); // agar xato bo‘lsa faylni o‘chir
    console.error("Register error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
};

exports.userLogin = async (req, res) => {
  const { username, password } = req.body || {};

  if (!username || !password || password.length < 4) {
    return res
      .status(400)
      .json({ error: "Password must be at least 4 characters" });
  }

  try {
    await checkInternetConnection();
    const result = await pool.query("SELECT * FROM users WHERE username = $1", [
      username,
    ]);
    const user = result.rows[0];
    console.log("User found:", !!user);
    if (!user) {
      return res.status(401).json({ error: "Invalid credentials" });
    }
    const isMatch = await bcrypt.compare(password, user.password);
    console.log("Password match:", isMatch);
    if (!isMatch) {
      return res.status(401).json({ error: "Invalid credentials" });
    }
    const { password: _, ...safeUser } = user;
    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );
    res.json({ token, user: safeUser });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
};
