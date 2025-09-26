const express = require("express");
const { getAllProducts, getSingleProduct } = require("../controllers/product");
const authentication = require("../middleware/authentication");
const productRouter = express.Router();

productRouter.get("/products", authentication, getAllProducts);
productRouter.get("/product/:id", authentication, getSingleProduct);
module.exports = productRouter;