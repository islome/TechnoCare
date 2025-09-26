const express = require("express");
const authentication = require("../../middleware/authentication");
const { getNotificationsByUserId, markNotificationAsRead, getMessageByUserId } = require("../../controllers/user/notification");
const router = express.Router();

router.get("/notification/:userId", authentication, getNotificationsByUserId);
router.put("/notification/:userId/read", authentication, markNotificationAsRead);
router.get("/messages/:userId", authentication, getMessageByUserId);

module.exports = router;