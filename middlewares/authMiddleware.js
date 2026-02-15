const jwt = require("jsonwebtoken");
const User = require("../models/user.modal");

// --- Protect Route (Login Required) ---
const protect = async (req, res, next) => {
  let token;

  // Read token from the cookie
  token = req.cookies.token;

  if (token) {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Add user info to the request object (excluding password)
      req.user = await User.findById(decoded.id).select("-password");

      next();
    } catch (error) {
      res.status(401).json({ message: "Not authorized, token failed" });
    }
  } else {
    res.status(401).json({ message: "Not authorized, no token" });
  }
};

// Add this new function to your auth middleware file
const protectOptional = async (req, res, next) => {
  // 1. Check for token
  let token;
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    token = req.headers.authorization.split(" ")[1];
  } else if (req.cookies.jwt) {
    // If you use cookies
    token = req.cookies.jwt;
  }

  // 2. If no token, just move on (Guest Mode)
  if (!token) {
    return next();
  }

  // 3. If token exists, verify it (Logged In Mode)
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.userId).select("-password");
    next();
  } catch (error) {
    // If token is invalid, treat as guest (or you can error if you prefer strictness)
    next();
  }
};

// --- Admin/Instructor Only ---
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        message: `User role '${req.user.role}' is not authorized to access this route`,
      });
    }
    next();
  };
};

module.exports = { protect, authorize, protectOptional };
