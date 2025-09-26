const pool = require("../config/db");

const uploadImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "Rasm yuklanmadi" });
    }

    const { venue_id } = req.body;
    const image_url = `/uploads/${req.file.filename}`;

    const result = await pool.query(
      "INSERT INTO images (venue_id, image_url) VALUES ($1, $2) RETURNING *",
      [venue_id, image_url]
    );

    res.status(201).json({
      message: "Rasm muvaffaqiyatli yuklandi",
      image: result.rows[0],
    });
  } catch (error) {
    console.error("Rasm yuklashda xato:", error);
    res.status(500).json({ message: "Server xatosi" });
  }
};

const getImageByVenueId = async (req, res) => {
  try {
    const { venue_id } = req.params;

    const result = await pool.query(
      "SELECT * FROM images WHERE venue_id = $1",
      [venue_id]
    );

    res.status(200).json(result.rows);
  } catch (error) {
    console.error("Rasmlarni olishda xato:", error);
    res.status(500).json({ message: "Server xatosi" });
  }
};

const getAllImages = async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM images");
    res.status(200).json(result.rows);
  } catch (error) {
    console.error("Rasmlarni olishda xato:", error);
    res.status(500).json({ message: "Server xatosi" });
  }
};

module.exports = { uploadImage, getAllImages, getImageByVenueId }; // To'g'ri
