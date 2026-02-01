const User = require("../models/user.modal"); // Ensure path matches your User model
const Course = require("../models/course.modal"); // Ensure path matches your Course model

// Add to Cart
exports.addToCart = async (req, res) => {
  try {
    const { courseId } = req.body; // Get from Body
    const userId = req.user._id;

    if (!courseId) {
      return res
        .status(400)
        .json({ success: false, message: "Course ID is required" });
    }

    const course = await Course.findById(courseId);
    if (!course) {
      return res
        .status(404)
        .json({ success: false, message: "Course not found" });
    }

    // $addToSet only adds if it doesn't exist (Prevent Duplicates)
    await User.findByIdAndUpdate(userId, {
      $addToSet: { cart: courseId },
    });

    res.status(200).json({
      success: true,
      message: "Course added to cart",
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: "Error adding to cart" });
  }
};

// Remove from Cart
exports.removeFromCart = async (req, res) => {
  try {
    const { courseId } = req.params; // Get from URL Params (standard for delete)
    const userId = req.user._id;

    if (!courseId) {
      return res
        .status(400)
        .json({ success: false, message: "Course ID is required" });
    }

    const course = await Course.findById(courseId);
    if (!course) {
      return res
        .status(404)
        .json({ success: false, message: "Course not found" });
    }

    await User.findByIdAndUpdate(userId, {
      $pull: { cart: courseId },
    });

    res.status(200).json({
      success: true,
      message: "Course removed from cart",
    });
  } catch (error) {
    console.log(error);
    res
      .status(500)
      .json({ success: false, message: "Error removing from cart" });
  }
};

// Get Cart Items
exports.getCartItems = async (req, res) => {
  try {
    const userId = req.user._id;
    const user = await User.findById(userId);

    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    // Find all courses whose IDs are in the user's cart array
    const cartItems = await Course.find({ _id: { $in: user.cart } });

    if (!cartItems) {
      return res
        .status(404)
        .json({ success: false, message: "Cart items not found" });
    }

    res.status(200).json({
      success: true,
      data: cartItems,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: "Error fetching cart" });
  }
};
