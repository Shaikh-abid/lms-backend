const mongoose = require("mongoose");

const OrderSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  userName: String,
  userEmail: String,

  courseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Course",
    required: true,
  },
  courseTitle: String,
  courseImage: String,
  coursePrice: String, // Stores the final discounted price paid

  instructorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  instructorName: String,

  paymentMethod: String, // e.g., "Credit Card", "Paypal"
  paymentStatus: {
    type: String,
    default: "confirmed", // Since it's a dummy payment, we default to confirmed
  },
  paymentId: String, // The dummy ID generated in frontend or backend
  payerId: String, // Optional: if you want to store a fake payer ID

  orderDate: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("Order", OrderSchema);
