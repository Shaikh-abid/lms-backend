const Coupon = require("../models/coupons.modal");

// 1. Create Coupon
exports.createCoupon = async (req, res) => {
  try {
    const {
      code,
      courseId,
      discountPercentage,
      validFrom,
      validUntil,
      // maxUses,
    } = req.body;

    // Check if code already exists
    const existingCoupon = await Coupon.findOne({ code: code.toUpperCase() });
    if (existingCoupon) {
      return res.status(400).json({ message: "Coupon code already exists!" });
    }

    const newCoupon = await Coupon.create({
      code: code.toUpperCase(),
      instructor: req.user._id, // From authMiddleware
      courseId,
      discountPercentage,
      validFrom,
      validUntil,
      // maxUses,
    });

    res.status(201).json(newCoupon);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 2. Get Instructor's Coupons
exports.getInstructorCoupons = async (req, res) => {
  try {
    const coupons = await Coupon.find({ instructor: req.user._id })
      .populate("courseId", "courseTitle") // Show course name in UI
      .sort({ createdAt: -1 });

    res.json(coupons);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 3. Toggle Active Status
exports.updateCouponStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { isActive } = req.body;

    const coupon = await Coupon.findOneAndUpdate(
      { _id: id, instructor: req.user._id }, // Ensure ownership
      { isActive },
      { new: true }
    );

    if (!coupon) return res.status(404).json({ message: "Coupon not found" });

    res.json(coupon);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 4. Delete Coupon
exports.deleteCoupon = async (req, res) => {
  try {
    const { id } = req.params;

    const coupon = await Coupon.findOneAndDelete({
      _id: id,
      instructor: req.user._id,
    });

    if (!coupon)
      return res
        .status(404)
        .json({ message: "Coupon not found or unauthorized" });

    res.json({ message: "Coupon deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getPublicCoupons = async (req, res) => {
  try {
    const currentDate = new Date();

    // Fetch coupons that are:
    // 1. Active
    // 2. Not Expired (validUntil > now)
    // 3. Has remaining uses (usedCount < maxUses)
    const coupons = await Coupon.find({
      isActive: true,
      validUntil: { $gt: currentDate },
      // $expr: { $lt: ["$usedCount", "$maxUses"] }, // MongoDB comparison
    })
      .populate("courseId", "courseTitle thumbnail price") // Show course details
      .select("-instructor"); // Hide backend stats

    res.json(coupons);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 6. Check/Apply Coupon (User Search)
exports.checkCouponValidity = async (req, res) => {
  try {
    const { code, courseId } = req.query; // Use Query params for GET
    const currentDate = new Date();

    // 1. Find the coupon (Case insensitive)
    const coupon = await Coupon.findOne({
      code: code.toUpperCase(),
      isActive: true,
    });

    if (!coupon) {
      return res.status(404).json({ message: "Invalid coupon code" });
    }

    // 2. Check Expiry
    if (coupon.validUntil < currentDate) {
      return res.status(400).json({ message: "This coupon has expired" });
    }

    // 3. Check Usage Limit
    // if (coupon.usedCount >= coupon.maxUses) {
    //   return res.status(400).json({ message: "Coupon usage limit reached" });
    // }

    // 4. Check Course Match (Optional: Global coupons might not have courseId)
    if (coupon.courseId.toString() !== courseId) {
      return res
        .status(400)
        .json({ message: "This coupon is not valid for this course" });
    }

    // 5. Return Success with Discount Info
    res.json({
      message: "Coupon Applied",
      discountPercentage: coupon.discountPercentage,
      code: coupon.code,
      couponId: coupon._id,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
