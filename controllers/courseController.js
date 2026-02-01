const Course = require("../models/course.modal");
const cloudinary = require("../config/cloudinary");
const streamifier = require("streamifier");
const orderModal = require("../models/order.modal");

// --- Helper: Upload to Cloudinary via Stream ---
uploadToCloudinary = (buffer) => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      { resource_type: "auto", folder: "lms_courses" },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );
    streamifier.createReadStream(buffer).pipe(uploadStream);
  });
};

const deleteMediaFromCloudinary = async (publicId) => {
  try {
    await cloudinary.uploader.destroy(publicId);
  } catch (error) {
    console.log(error);
  }
};

// 1. Create New Course (Draft)
exports.createCourse = async (req, res) => {
  try {
    const {
      courseTitle,
      category,
      level,
      price,
      description,
      courseOverview,
      coursePrerequisites,
      courseFor,
      duration,
      originalPrice,
      language,
      subtitle,
    } = req.body;

    let thumbnailUrl = "";
    if (req.file) {
      const result = await uploadToCloudinary(req.file.buffer);
      thumbnailUrl = result.secure_url;
    }

    const newCourse = await Course.create({
      instructor: req.user._id,
      courseTitle,
      category,
      level,
      price,
      description,
      courseOverview,
      coursePrerequisites,
      courseFor,
      duration,
      originalPrice,
      language,
      subtitle,
      thumbnail: thumbnailUrl,
    });

    res.status(201).json(newCourse);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 2. Add Section to Course
exports.addSection = async (req, res) => {
  const { courseId } = req.params;
  const { sectionTitle } = req.body;

  try {
    const course = await Course.findById(courseId);
    if (!course) return res.status(404).json({ message: "Course not found" });

    if (course.instructor.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: "Not authorized" });
    }

    course.courseContent.push({ sectionTitle, lectures: [] });
    await course.save();

    res.status(200).json(course);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 3. Add Lecture (Video) to a Section
exports.addLecture = async (req, res) => {
  const { courseId, sectionId } = req.params;
  const { title, isFreePreview, notes, videoDescription } = req.body;

  try {
    const course = await Course.findById(courseId);
    if (!course) return res.status(404).json({ message: "Course not found" });

    if (course.instructor.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: "Not authorized" });
    }

    if (!req.file)
      return res.status(400).json({ message: "Video file is required" });

    const result = await uploadToCloudinary(req.file.buffer);

    const sectionIndex = course.courseContent.findIndex(
      (sec) => sec._id.toString() === sectionId
    );

    if (sectionIndex === -1)
      return res.status(404).json({ message: "Section not found" });

    const newLecture = {
      title,
      notes,
      videoDescription,
      videoUrl: result.secure_url,
      publicId: result.public_id,
      freePreview: isFreePreview === "true",
    };

    course.courseContent[sectionIndex].lectures.push(newLecture);
    await course.save();

    res.status(200).json(course);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 4. Get All Courses
exports.getAllCourses = async (req, res) => {
  try {
    const { category, level, language, search, sort } = req.query;

    let query = { isPublished: true };

    if (category && category !== "All Categories") query.category = category;
    if (level && level !== "All Levels") query.level = level;
    if (language && language !== "All Languages") query.language = language;
    if (search) query.courseTitle = { $regex: search, $options: "i" };

    let sortOptions = {};
    if (sort === "price-asc") sortOptions.price = 1;
    else if (sort === "price-desc") sortOptions.price = -1;
    else if (sort === "newest") sortOptions.createdAt = -1;

    const courses = await Course.find(query)
      .populate("instructor", "name avatar")
      .sort(sortOptions);

    res.json(courses);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get Course by ID
exports.getCourseById = async (req, res) => {
  try {
    const course = await Course.findById(req.params.courseId).populate(
      "instructor",
      "name avatar"
    );

    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }
    res.json(course);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update Course Details
exports.updateCourse = async (req, res) => {
  try {
    const { courseId } = req.params;
    const {
      courseTitle,
      subtitle,
      description,
      price,
      originalPrice,
      category,
      level,
      language,
      duration,
      courseOverview,
      coursePrerequisites,
      courseFor,
      isPublished,
    } = req.body;

    const course = await Course.findById(courseId);
    if (!course) return res.status(404).json({ message: "Course not found" });

    if (course.instructor.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: "Not authorized" });
    }

    let thumbnailUrl = course.thumbnail;
    if (req.file) {
      const result = await uploadToCloudinary(req.file.buffer);
      thumbnailUrl = result.secure_url;
    }

    course.courseTitle = courseTitle || course.courseTitle;
    course.subtitle = subtitle || course.subtitle;
    course.description = description || course.description;
    course.price = price || course.price;
    course.originalPrice = originalPrice || course.originalPrice;
    course.category = category || course.category;
    course.level = level || course.level;
    course.language = language || course.language;
    course.duration = duration || course.duration;
    course.courseOverview = courseOverview || course.courseOverview;
    course.coursePrerequisites = coursePrerequisites || course.coursePrerequisites;
    course.courseFor = courseFor || course.courseFor;
    course.thumbnail = thumbnailUrl;

    if (isPublished !== undefined) {
      course.isPublished = isPublished === "true";
    }

    await course.save();
    res.json(course);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Edit Lecture
exports.editLecture = async (req, res) => {
  const { courseId, sectionId, lectureId } = req.params;
  const { title, videoDescription, notes, isFreePreview } = req.body;

  try {
    const course = await Course.findById(courseId);
    if (!course) return res.status(404).json({ message: "Course not found" });

    if (course.instructor.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: "Not authorized" });
    }

    const section = course.courseContent.id(sectionId);
    if (!section) return res.status(404).json({ message: "Section not found" });

    const lecture = section.lectures.id(lectureId);
    if (!lecture) return res.status(404).json({ message: "Lecture not found" });

    if (title) lecture.title = title;
    if (videoDescription) lecture.videoDescription = videoDescription;
    if (notes) lecture.notes = notes;
    if (isFreePreview !== undefined)
      lecture.freePreview = isFreePreview === "true";

    if (req.file) {
      if (lecture.publicId) {
        await deleteMediaFromCloudinary(lecture.publicId);
      }
      const result = await uploadToCloudinary(req.file.buffer);
      lecture.videoUrl = result.secure_url;
      lecture.publicId = result.public_id;
    }

    await course.save();
    res.json(course);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getAllCoursesByInstructor = async (req, res) => {
  try {
    const courses = await Course.find({ instructor: req.user._id });
    if (!courses || courses.length === 0) {
      return res.status(404).json({ message: "No courses created by this instructor" });
    }
    res.json({
      success: true,
      message: "Courses fetched successfully",
      courses,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getAnalytics = async (req, res) => {
  try {
    const courses = await Course.find({ instructor: req.user._id });
    if (!courses || courses.length === 0) {
      return res.status(404).json({ message: "No courses created by this instructor" });
    }
    const totalStudents = courses.reduce(
      (acc, course) => acc + course.studentsEnrolled.length,
      0
    );
    const totalOrders = await orderModal.find({ instructorId: req.user._id });
    const totalRevenue = totalOrders.reduce(
      (acc, order) => acc + parseInt(order.coursePrice),
      0
    );
    const totalHours = courses.reduce(
      (acc, course) => acc + parseInt(course.duration),
      0
    );
    res.json({
      success: true,
      message: "Analytics fetched successfully",
      totalStudents,
      totalCourses: courses.length,
      totalRevenue,
      totalHours,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};