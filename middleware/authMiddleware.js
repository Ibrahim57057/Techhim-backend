const jwt = require("jsonwebtoken");
const { promisify } = require("util"); // built into Node — no install needed
const User = require("../models/userModel");

// This function runs BEFORE the actual route handler on any route it's
// attached to. Its only job: confirm there's a valid token, and if so,
// attach the real user to req.user so later code can use it.
exports.protect = async (req, res, next) => {
  let token;

  // The standard way tokens are sent: an "Authorization" header
  // shaped like:  Authorization: Bearer <the-actual-token>
  if (req.headers.authorization?.startsWith("Bearer")) {
    token = req.headers.authorization.split(" ")[1];
  }

  if (!token) {
    return res
      .status(401)
      .json({ status: "fail", message: "You are not logged in." });
  }

  try {
    // jwt.verify normally uses a callback; promisify lets us use await instead,
    // matching the async/await style the rest of our app uses.
    const decoded = await promisify(jwt.verify)(token, process.env.JWT_SECRET);

    // Confirm the user in the token still actually exists (wasn't deleted)
    const currentUser = await User.findById(decoded.id);
    if (!currentUser) {
      return res
        .status(401)
        .json({ status: "fail", message: "This user no longer exists." });
    }

    req.user = currentUser; // NOW every controller after this can use req.user
    next(); // pass control to the actual route handler
  } catch (err) {
    return res
      .status(401)
      .json({ status: "fail", message: "Invalid or expired token." });
  }
};

// A "middleware factory" — a function that RETURNS a middleware.
// Usage: restrictTo('instructor', 'admin') creates a middleware that only
// lets those two roles through. This is reusable for ANY future route
// that needs role-based restriction — courses, payments, admin panels, etc.
exports.restrictTo = (...allowedRoles) => {
  return (req, res, next) => {
    // req.user only exists because "protect" ran first and attached it
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        status: "fail",
        message: "You do not have permission to perform this action.",
      });
    }
    next();
  };
};

// Like protect(), but NEVER blocks the request. If there's a valid token,
// attach req.user. If not (or it's invalid), just continue as a stranger.
exports.optionalAuth = async (req, res, next) => {
  let token;
  if (req.headers.authorization?.startsWith("Bearer")) {
    token = req.headers.authorization.split(" ")[1];
  }

  if (!token) return next(); // no token at all — proceed as anonymous

  try {
    const decoded = await promisify(jwt.verify)(token, process.env.JWT_SECRET);
    const currentUser = await User.findById(decoded.id);
    if (currentUser) req.user = currentUser;
  } catch (err) {
    // invalid/expired token on a public route — just proceed as anonymous
  }
  next();
};
