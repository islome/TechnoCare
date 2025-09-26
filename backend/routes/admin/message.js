const express = require("express");
const authentication = require("../../middleware/authentication");
const { getAllNotifications, createMessage, getMessageByUserId, getConversation, deleteMessage } = require("../../controllers/admin/message");
const router = express.Router();

router.get("/notifications", authentication, getAllNotifications);
router.post("/message", authentication, createMessage);
router.get("/messages/:userId", authentication, getMessageByUserId);
router.get("/conversation/:userId", authentication, getConversation);
router.delete("/message/:messageId", authentication, deleteMessage);
module.exports = router;