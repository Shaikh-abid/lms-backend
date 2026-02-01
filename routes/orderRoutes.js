const express = require("express");
const { createOrder } = require("../controllers/orderController");

const router = express.Router();

router.post("/make-payment", createOrder);

module.exports = router;
