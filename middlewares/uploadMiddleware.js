const multer = require("multer");
const path = require("path");

// Set storage engine (we keep it in memory temporarily)
const storage = multer.memoryStorage();

// Check file type
const checkFileType = (file, cb) => {
  const filetypes = /jpeg|jpg|png|webp|mp4|mkv/; // Allow images and videos
  const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = filetypes.test(file.mimetype);

  if (mimetype && extname) {
    return cb(null, true);
  } else {
    cb(new Error("Error: Images and Videos Only!"));
  }
};

const upload = multer({
  storage,
  limits: { fileSize: 1024 * 1024 * 1024 }, // Limit file size upto 1 GB
  fileFilter: function (req, file, cb) {
    checkFileType(file, cb);
  },
});

module.exports = upload;
