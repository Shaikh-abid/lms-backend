const express = require("express");
const {
  getAllStudentViewCourses,
  getStudentCourseDetails,
  markLectureCompleted,
} = require("../controllers/studentController");
const router = express.Router();
const authMiddleware = require("../middlewares/authMiddleware");

router.get("/get-all-courses", getAllStudentViewCourses);
// Use the OPTIONAL protect middleware
router.get(
  "/get/details",
  authMiddleware.protectOptional,
  getStudentCourseDetails,
);
router.post(
  "/course/progress/mark-complete",
  authMiddleware.protect,
  markLectureCompleted,
);

module.exports = router;
