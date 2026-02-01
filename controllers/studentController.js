const courseModal = require("../models/course.modal.js");
const CourseProgressModal = require("../models/courseprogress.modal.js");

exports.getAllStudentViewCourses = async (req, res) => {
  try {
    const {
      searchQuery,
      selectedCategories,
      selectedLevels,
      selectedLanguages,
      sortBy,
      limit = 10,
      page = 1,
    } = req.query;

    let filters = { isPublished: true };

    // --- 1. Category Filter ---
    // Handles multiple categories: ?category=React,Node,JS
    if (selectedCategories.length > 0) {
      const categories = selectedCategories.split(",");
      filters.category = { $in: categories };
    }

    // --- 2. Level Filter ---
    if (selectedLevels.length > 0) {
      const levels = selectedLevels.split(",");
      filters.level = { $in: levels };
    }

    // --- 3. Language Filter ---
    if (selectedLanguages.length > 0) {
      const languages = selectedLanguages.split(",");
      filters.language = { $in: languages };
    }

    // --- 4. Sorting Logic ---
    let sortParam = {};
    switch (sortBy) {
      case "price-low":
        sortParam.price = 1; // Ascending
        break;
      case "price-high":
        sortParam.price = -1; // Descending
        break;
      case "newest":
        sortParam.createdAt = -1; // Newest first
        break;
      case "oldest":
        sortParam.createdAt = 1; // Oldest first
        break;
      default:
        sortParam.price = 1;
    }

    // --- 5. Execute Query ---
    const courses = await courseModal
      .find(filters)
      .sort(sortParam)
      .skip((page - 1) * limit) // Pagination logic (optional)
      .limit(parseInt(limit))
      .populate("instructor", "name avatar") // Show instructor details
      .select("-courseContent.videoUrl -courseContent.publicId"); // SECURITY: Don't send video links here

    const totalCourses = await courseModal.countDocuments(filters);

    res.json({
      success: true,
      message: "Courses fetched successfully",
      data: courses,
      pagination: {
        totalCourses,
        totalPages: Math.ceil(totalCourses / limit),
        currentPage: parseInt(page),
      },
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Some error occurred!",
    });
  }
};

exports.getStudentCourseDetails = async (req, res) => {
  try {
    const { id } = req.query;
    const userId = req.user._id; // From your JWT middleware

    // 1. Fetch the course
    // We populate the instructor (only name/avatar) and the curriculum (lectures)
    const courseDetails = await courseModal
      .findById({ _id: id })
      .populate({
        path: "instructor",
        select: "fullName email avatar", // Only show public info
      })
      .populate({
        path: "courseContent", // Assuming you have a 'curriculum' or 'lectures' array
        match: {
          isPublished: true,
        }, // IMPORTANT: Only fetch published lectures
        select: "title isFreePreview videoUrl duration", // Hide sensitive internal IDs if needed
      });

    if (!courseDetails) {
      return res.status(404).json({
        success: false,
        message: "Course not found",
      });
    }

    // 2. Check if the course is active/published (Students shouldn't see draft courses)
    if (!courseDetails.isPublished) {
      return res.status(404).json({
        success: false,
        message: "Course is currently not available",
      });
    }

    // 3. Check if the student has already purchased/enrolled
    // This depends on how you store purchases. It might be in a 'Purchase' model or 'CourseProgress'
    const courseProgress = await CourseProgressModal.findOne({
      userId: userId,
      courseId: id,
    });

    // If progress exists, they are enrolled
    const isEnrolled = !!courseProgress;

    // 4. Return the data
    res.status(200).json({
      success: true,
      data: {
        courseDetails,
        isEnrolled, // Frontend uses this to show "Start Learning" vs "Buy Now"
        progress: courseProgress ? courseProgress.completedLectures : [], // Optional: Send progress if they own it
      },
    });
  } catch (e) {
    console.log(e);
    res.status(500).json({
      success: false,
      message: "Some error occurred in getStudentCourseDetails",
    });
  }
};


exports.markLectureCompleted = async (req, res) => {
  try {
    const { courseId, lectureId } = req.body;
    const userId = req.user.id;

    // 1. Find the progress document for this user and course
    let progress = await CourseProgressModal.findOne({
      userId,
      courseId,
    });

    if (!progress) {
      // If no progress exists yet (edge case), create it
      progress = new CourseProgressModal({
        userId,
        courseId,
        completedVideos: [],
        completed: false,
      });
    }

    // 2. Check if lecture is already completed
    const isAlreadyCompleted = progress.completedVideos.includes(lectureId);

    if (!isAlreadyCompleted) {
      // 3. Add the lecture ID
      progress.completedVideos.push(lectureId);

      // 4. Calculate new progress percentage
      const course = await courseModal.findById(courseId);
      
      // Calculate total lectures in the course
      let totalLectures = 0;
      if (course && course.courseContent) {
        totalLectures = course.courseContent.reduce(
          (acc, section) => acc + (section.lectures ? section.lectures.length : 0),
          0
        );
      }

      // Avoid division by zero
      if (totalLectures > 0) {
        progress.courseProgress = (progress.completedVideos.length / totalLectures) * 100;
      } else {
        progress.courseProgress = 100; // If no lectures, it's complete
      }

      // 5. Mark entire course as completed if progress is 100
      if (progress.courseProgress >= 100) {
        progress.completed = true;
        progress.completionDate = new Date();
      }

      await progress.save();
    }

    res.status(200).json({
      success: true,
      message: "Lecture marked as complete",
      data: progress,
    });

  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Some error occurred",
    });
  }
};