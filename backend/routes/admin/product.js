const express = require("express");
const {
  addProduct,
  updateProduct,
  getSingleProduct,
  deleteProduct,
} = require("../../controllers/admin/product");
const authentication = require("../../middleware/authentication");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const router = express.Router();
const isAdmin = (req, res, next) => {
  if (req.user.role !== "admin")
    return res.status(403).json({ error: "Stupid, you're not Admin" });
  next();
};
const uploadDir = "./uploads";
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${Math.random()
      .toString(36)
      .slice(2, 11)}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  },
});

const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    const filetypes = /jpeg|jpg|png/;
    const extname = filetypes.test(
      path.extname(file.originalname).toLowerCase()
    );
    const mimetype = filetypes.test(file.mimetype);

    if (extname && mimetype) {
      cb(null, true);
    } else {
      cb(new Error("Only JPEG/JPG/PNG images are allowed!"));
    }
  },
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit per file
}).array("images", 4);

router.post("/product", authentication, isAdmin, upload, addProduct);
router.put("/product/:id", authentication, isAdmin, upload, updateProduct);
router.get("/product/single/:id", getSingleProduct);
router.delete("/product/:id", authentication, isAdmin, deleteProduct);

module.exports = router;
