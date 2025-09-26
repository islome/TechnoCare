const express = require("express");
const authentication = require("../../middleware/authentication");
const { getAllorders, approveOrder, getOrdersByUserId } = require("../../controllers/orders");
const router = express.Router();

const isAdmin = (req, res, next) => {
  if (req.user.role !== "admin")
    return res.status(403).json({ error: "Forbidden" });
  next();
};
router.get("/orders", authentication, isAdmin, getAllorders);
router.put("/:id/approve", authentication, isAdmin, approveOrder);
router.get("/orders/:userId", authentication, getOrdersByUserId);

module.exports = router;