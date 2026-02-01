const mongoose = require("mongoose");

const courseProgressSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    courseId: { type: mongoose.Schema.Types.ObjectId, ref: "Course" },
    completedVideos: [
      {
        type: mongoose.Schema.Types.ObjectId, // We store the Lecture ID here
      },
    ],
    completed: { type: Boolean, default: false }, // If true, show "Wooow" effect
  },
  { timestamps: true }
);

// CHANGE THIS LINE:
// Check if "CourseProgress" is already in mongoose.models before defining it
module.exports =
  mongoose.models.CourseProgress ||
  mongoose.model("CourseProgress", courseProgressSchema);
