const express = require("express");
const authentication = require("../middleware/authentication");
const { createOrder } = require("../controllers/orders");
const router = express.Router();

router.post("/order", authentication, createOrder);

module.exports = router;
