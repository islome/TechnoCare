const express = require("express");
const multer = require("multer");
const path = require("path");
const pool = require("../config/db");
const {
  uploadImage,
  getAllImages,
  getImageByVenueId,
} = require("../controllers/imageController"); // To'g'ri import

const router = express.Router();

// Multer sozlamasi
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = ["image/jpeg", "image/png", "image/jpg"];
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error("Faqat JPEG, PNG yoki JPG fayllar ruxsat etiladi"), false);
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 },
});

// To'g'ri handler funksiyasi
router.post("/upload", upload.single("image"), uploadImage);
router.get("/images", getAllImages);
router.get("/venue/:venue_id/image", getImageByVenueId);

module.exports = router;
