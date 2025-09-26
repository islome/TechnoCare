const express = require("express");
const { userLogin, registerUser } = require("../controllers/Register");
const upload = require("../middleware/uploadFile");
const router = express.Router();

router.post("/register", upload.single("user_image"), registerUser);
router.post("/login", userLogin);

module.exports = router;
