const express = require("express");
const authentication = require("../../middleware/authentication");
const { createOrder, deleteOrder } = require("../../controllers/orders");
const {
  addFavorite,
  getFavoritesByUserId,
  getOrdersByUserId,
  removeFavorite,
  checkFavorite,
  deleteAllFavorites,
  updateAllOrdersToProcessing,
  getPaidOrdersByUserId,
} = require("../../controllers/user/orders");
const router = express.Router();

const isUser = (req, res, next) => {
  if (req.user.role !== "user")
    return res.status(403).json({ error: "Forbidden, you're not the User!" });
  next();
};

router.post("/order", authentication, isUser, createOrder);
router.post("/favorite/:id", authentication, isUser, addFavorite);
router.delete("/favorite/:id", authentication, removeFavorite);
router.get("/favorite/:id", authentication, checkFavorite);
router.delete("/favorites/:userId", authentication, deleteAllFavorites);
router.get("/favorites/:userId", authentication, isUser, getFavoritesByUserId);
router.get("/orders/:userId", authentication, getOrdersByUserId);
router.delete("/order/:order_id", authentication, isUser, deleteOrder);
router.put(
  "/orders/processing/all",
  authentication,
  isUser,
  updateAllOrdersToProcessing
);
router.get("/orderlarim", authentication, isUser, getPaidOrdersByUserId);

module.exports = router;
