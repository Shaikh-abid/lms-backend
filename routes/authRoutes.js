const express = require("express");
const {
  registerUser,
  loginUser,
  logoutUser,
  checkAuth,
  updatePassword,
  updateProfile,
} = require("../controllers/authController");

const { protect } = require("../middlewares/authMiddleware");
const upload = require("../middlewares/uploadMiddleware");

const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/logout", logoutUser);
router.get("/check", protect, checkAuth);
router.patch("/update-password", protect, updatePassword);
router.patch(
  "/update-profile",
  upload.single("avatar"),
  protect,
  updateProfile
);

module.exports = router;
