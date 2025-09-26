const multer = require("multer");
const path = require("path");

// Fayllarni saqlash konfiguratsiyasi
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/"); // uploads papkaga saqlanadi
  },
  filename: (req, file, cb) => {
    cb(
      null,
      Date.now() +
        "-" +
        Math.round(Math.random() * 1e9) +
        path.extname(file.originalname)
    );
  },
});

// Faqat rasm fayllarini qabul qilish
const fileFilter = (req, file, cb) => {
  const allowed = ["image/jpeg", "image/png", "image/jpg", "image/webp"];
  if (allowed.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error("Faqat rasm fayllari yuklash mumkin!"), false);
  }
};

const upload = multer({ storage, fileFilter });

module.exports = upload;
