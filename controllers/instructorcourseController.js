const Course = require("../models/course.modal");

// 5. Get Public Courses (Excluding the Logged-in Instructor)
exports.getCoursesForInstructorExplore = async (req, res) => {
  try {
    const {
      searchQuery,
      selectedCategories,
      selectedLevels,
      selectedLanguages,
      sortBy,
    } = req.query;
    const currentUserId = req.user._id;

    console.log(selectedCategories, selectedLevels, selectedLanguages, sortBy);

    // --- 1. Base Query: Published AND NOT My Course ---
    let query = {
      isPublished: true,
      instructor: { $ne: currentUserId }, // $ne means "Not Equal"
    };

    // --- 2. Apply Filters ---
    if (selectedCategories && selectedCategories.length > 0) {
      query.category = { $in: selectedCategories };
    }
    if (selectedLevels && selectedLevels.length > 0) {
      query.level = { $in: selectedLevels };
    }
    if (selectedLanguages && selectedLanguages.length > 0) {
      query.language = { $in: selectedLanguages };
    }
    if (searchQuery) {
      query.courseTitle = { $regex: searchQuery, $options: "i" };
    }

    // --- 3. Apply Sorting ---
    let sortOptions = { createdAt: -1 }; // Default: Newest first

    if (sortBy === "price-low") {
      sortOptions = { price: 1 };
    } else if (sortBy === "price-high") {
      sortOptions = { price: -1 };
    }

    const courses = await Course.find(query)
      .populate("instructor", "name avatar")
      .sort(sortOptions);

    if (!courses || courses.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No courses found",
      });
    }

    res.json({
      success: true,
      message: "Courses fetched successfully",
      courses,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// get course by ID

// 6. Get Course Details for Instructor Explore (View before Buy)
exports.getCourseDetailsForInstructor = async (req, res) => {
  try {
    const { _id } = req.query;
    const currentUserId = req.user._id;

    const course = await Course.findById(_id)
      .populate("instructor", "name avatar bio") // Get instructor bio/details
      .populate("studentsEnrolled", "_id"); // To check if already enrolled

    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }

    // Check if the current user has already bought this course
    const isAlreadyEnrolled = course.studentsEnrolled.some(
      (student) => student._id.toString() === currentUserId.toString()
    );

    // --- SECURITY FILTER ---
    // We need to modify the courseContent to hide video URLs for locked lectures
    const sanitizedContent = course.courseContent.map((section) => ({
      _id: section._id,
      sectionTitle: section.sectionTitle,
      lectures: section.lectures.map((lecture) => {
        // If enrolled OR it's a free preview -> Send Video URL
        const canWatch = isAlreadyEnrolled || lecture.freePreview;

        return {
          _id: lecture._id,
          title: lecture.title,
          videoDescription: lecture.videoDescription,
          duration: lecture.duration,
          freePreview: lecture.freePreview,
          // 🔒 HIDE URL if not allowed
          videoUrl: canWatch ? lecture.videoUrl : null,
          publicId: canWatch ? lecture.publicId : null,
        };
      }),
    }));

    // Return the course with sanitized content and enrollment status
    res.json({
      ...course.toObject(),
      courseContent: sanitizedContent,
      isEnrolled: isAlreadyEnrolled, // Frontend needs this to show "Go to Course" vs "Buy Now"
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
