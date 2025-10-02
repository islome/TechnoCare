const express = require("express");
const authentication = require("../../middleware/authentication");
const { getAllorders, approveOrder, getOrdersByUserId } = require("../../controllers/orders");
const { getAllOrdersByUserId } = require("../../controllers/admin/users");
const router = express.Router();

const isAdmin = (req, res, next) => {
  if (req.user.role !== "admin")
    return res.status(403).json({ error: "Forbidden" });
  next();
};
router.get("/orders", authentication, isAdmin, getAllorders);
router.put("/approve/:id", authentication, isAdmin, approveOrder);
router.get("/orders/:userId", authentication, getOrdersByUserId);
router.get("/orders/user/:userId", authentication, isAdmin, getAllOrdersByUserId);

module.exports = router;