const express = require("express");
const {
  getCoursesForInstructorExplore,
  getCourseDetailsForInstructor,
} = require("../controllers/instructorcourseController");
const router = express.Router();
const { protect, authorize } = require("../middlewares/authMiddleware");
// Routes
router.get(
  "/instructor-courses",
  protect,
  authorize("instructor", "admin"),
  getCoursesForInstructorExplore
);

router.get(
  "/instructor-course-details",
  protect,
  authorize("instructor", "admin"),
  getCourseDetailsForInstructor
);

module.exports = router;

