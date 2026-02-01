const mongoose = require("mongoose");

// Sub-schema for Lectures (Videos)
const lectureSchema = new mongoose.Schema({
  title: { type: String, required: true },
  videoUrl: { type: String, required: true }, // Cloudinary URL
  videoDescription: { type: String },
  notes: { type: String },
  publicId: { type: String, required: true }, // Cloudinary Public ID (for deletion)
  freePreview: { type: Boolean, default: false }, // Can non-purchasers watch?
});

// Sub-schema for Sections (Grouping lectures)
const sectionSchema = new mongoose.Schema({
  sectionTitle: { type: String, required: true },
  lectures: [lectureSchema], // Array of lectures inside this section
});

const courseSchema = new mongoose.Schema(
  {
    instructor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    courseTitle: { type: String, required: true },
    subtitle: { type: String },
    description: { type: String },
    thumbnail: { type: String }, // Cloudinary Image URL
    category: { type: String, required: true },
    level: {
      type: String,
      enum: ["Beginner", "Intermediate", "Advanced"],
      required: true,
    },
    language: { type: String, required: true },
    price: { type: Number, required: true },
    originalPrice: { type: Number },
    duration: { type: String, required: true },
    courseOverview: { type: String },
    coursePrerequisites: { type: String },
    courseFor: { type: String },
    courseContent: [sectionSchema], // The curriculum structure
    studentsEnrolled: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],
    isPublished: { type: Boolean, default: false }, // Draft vs Published
  },
  { timestamps: true }
);

module.exports = mongoose.model("Course", courseSchema);
