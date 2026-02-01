const express = require("express");
const { protect, authorize } = require("../middlewares/authMiddleware");
const {
  createCoupon,
  getInstructorCoupons,
  updateCouponStatus,
  deleteCoupon,
  getPublicCoupons,
  checkCouponValidity,
} = require("../controllers/couponController");

const router = express.Router();

router.get("/get-available-coupons", getPublicCoupons);
router.post("/check-coupon", checkCouponValidity);
// Apply middleware to all routes
router.use(protect, authorize("instructor", "admin"));

router.post("/", createCoupon);
router.get("/", getInstructorCoupons);
router.put("/:id/status", updateCouponStatus); // Toggle Active
router.delete("/:id", deleteCoupon);

module.exports = router;
