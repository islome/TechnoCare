const express = require("express");
const authentication = require("../../middleware/authentication");
const {
  addProductToCart,
  getCartProducts,
  cancelProductCart,
  decreaseProductCount,
} = require("../../controllers/user/cart");
const router = express.Router();

router.post("/cart", authentication, addProductToCart);
router.get("/cart/:userId", authentication, getCartProducts);
router.delete("/cart/:productId/:userId", authentication, cancelProductCart);
router.put(
  "/cart/:userId/:productId/decrease",
  authentication,
  decreaseProductCount
);

module.exports = router;