const express = require("express");
const { protect, authorize } = require("../middlewares/authMiddleware");
const upload = require("../middlewares/uploadMiddleware");
const {
  createCourse,
  addSection,
  addLecture,
  getAllCourses,
  getAllCoursesByInstructor,
  getAnalytics,
  getCourseById,
  updateCourse,
  editLecture,
} = require("../controllers/courseController");

const router = express.Router();

// Public Route
router.get("/", getAllCourses);
router.get("/instructor-courses", protect, getAllCoursesByInstructor);
router.get(
  "/instructor-analytics",
  protect,
  authorize("instructor", "admin"),
  getAnalytics
);
router.get("/:courseId", getCourseById);
// Instructor Routes
router.post(
  "/create",
  protect,
  authorize("instructor", "admin"),
  upload.single("thumbnail"),
  createCourse
);

router.post(
  "/:courseId/sections",
  protect,
  authorize("instructor", "admin"),
  addSection
);

router.post(
  "/:courseId/sections/:sectionId/lectures",
  protect,
  authorize("instructor", "admin"),
  upload.single("video"),
  addLecture
);

// Update Course Basic Info
router.put(
  "/:courseId",
  protect,
  authorize("instructor", "admin"),
  upload.single("thumbnail"),
  updateCourse
);

// Edit Specific Lecture
router.put(
  "/:courseId/sections/:sectionId/lectures/:lectureId",
  protect,
  authorize("instructor", "admin"),
  upload.single("video"), // Allow new video upload
  editLecture
);

module.exports = router;
