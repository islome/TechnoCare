const express = require("express");
const authentication = require("../../middleware/authentication");
const { updateProfile } = require("../../controllers/user/profile");
const { getUserProfile } = require("../../controllers/user/orders");
const upload = require("../../middleware/uploadFile");
const router = express.Router();

router.put("/profile/:userId", authentication, upload.single("user_image"), updateProfile);
router.get("/profile/:userId", authentication, getUserProfile);

module.exports = router;