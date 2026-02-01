const mongoose = require("mongoose");

const couponSchema = new mongoose.Schema(
  {
    code: {
      // Changed from couponCode to code for simplicity
      type: String,
      required: true,
      unique: true,
      uppercase: true, // Forces "SAVE20" instead of "save20"
      trim: true,
    },
    instructor: {
      // Security: Track who owns this coupon
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    courseId: {
      // Changed from selectedCourse (String) to Ref
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
      required: true,
    },
    discountPercentage: {
      type: Number,
      required: true,
      min: 1,
      max: 100,
    },
    validFrom: {
      type: Date,
      required: true,
    },
    validUntil: {
      // Changed from validTill
      type: Date,
      required: true,
    },
    // maxUses: {
    //   // Changed from maximumUsage
    //   type: Number,
    //   default: 100,
    // },
    // usedCount: {
    //   // Track how many times it was used
    //   type: Number,
    //   default: 0,
    // },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

// Prevent duplicate codes globally?
// Ideally, codes should be unique per course or globally unique.
// This schema enforces GLOBAL uniqueness (e.g., only one "WELCOME50" can exist in the whole app).

module.exports = mongoose.model("Coupon", couponSchema);
