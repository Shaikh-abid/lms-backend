const express = require("express");
const router = express.Router();
const {
  addToCart,
  removeFromCart,
  getCartItems,
} = require("../controllers/cartController");

const { protect } = require("../middlewares/authMiddleware");

router.post("/add", protect, addToCart);
router.delete("/remove/:courseId", protect, removeFromCart);
router.get("/get", protect, getCartItems);

module.exports = router;
