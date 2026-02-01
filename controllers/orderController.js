const Order = require("../models/order.modal");
const Course = require("../models/course.modal");
const StudentCourseProgress = require("../models/courseprogress.modal");
const User = require("../models/user.modal");

const createOrder = async (req, res) => {
  try {
    const {
      userId,
      userName,
      userEmail,
      orderStatus,
      paymentMethod,
      paymentStatus,
      orderDate,
      paymentId,
      instructorId,
      instructorName,
      courseImage,
      courseTitle,
      courseId,
      coursePricing,
    } = req.body;

    // ------------------------------------------------------------------
    // 1. Create the Order Entry (History Record)
    // ------------------------------------------------------------------
    const newlyCreatedCourseOrder = new Order({
      userId,
      userName,
      userEmail,
      orderStatus,
      paymentMethod,
      paymentStatus,
      orderDate,
      paymentId,
      instructorId,
      instructorName,
      courseImage,
      courseTitle,
      courseId,
      coursePrice: coursePricing,
    });

    await newlyCreatedCourseOrder.save();

    // -----------------------------------------------------------------
    // 2. Update the Course Model (Push userId into studentsEnrolled)
    // -----------------------------------------------------------------
    // We use $addToSet to ensure the user isn't added twice if they somehow buy again
    await Course.findByIdAndUpdate(courseId, {
      $addToSet: { studentsEnrolled: userId },
    });

    // ------------------------------------------------------------------
    // 3. Update the User Model (Push courseId into enrolledCourses)
    // ------------------------------------------------------------------
    await User.findByIdAndUpdate(userId, {
      $addToSet: { enrolledCourses: courseId },
    });

    // ------------------------------------------------------------------
    // 4. Initialize Course Progress (So they can start watching)
    // ------------------------------------------------------------------
    const studentCourse = await StudentCourseProgress.findOne({
      userId: userId,
      courseId: courseId,
    });

    if (!studentCourse) {
      const newStudentCourse = new StudentCourseProgress({
        userId,
        courseId,
        completedVideos: [],
        // courseProgress: 0,
        isCompleted: false,
      });
      await newStudentCourse.save();
    }

    res.status(201).json({
      success: true,
      message: "Order confirmed",
      data: newlyCreatedCourseOrder,
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({
      success: false,
      message: "Some error occured!",
    });
  }
};

module.exports = { createOrder };
