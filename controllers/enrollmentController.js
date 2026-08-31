const Enrollment = require('../models/enrollmentModel');
const sendResponse = require('../utils/sendResponse');
const catchAsync = require('../utils/catchAsync');

// Enrolling is unique logic (needs the logged-in user's ID automatically
// attached, and needs a friendly error if they've already enrolled) —
// so we hand-write it rather than using the generic factory.
exports.enrollInCourse = catchAsync(async (req, res) => {
  try {
    const newEnrollment = await Enrollment.create({
      student: req.user.id, // from the "protect" middleware — never trust the client to send this
      course: req.body.courseId,
    });

    sendResponse(res, 201, newEnrollment);
  } catch (err) {
    // MongoDB error code 11000 = "duplicate key" — exactly what our
    // unique index above triggers if they try to enroll twice
    if (err.code === 11000) {
      return res.status(400).json({
        status: 'fail',
        message: 'You are already enrolled in this course.',
      });
    }
    throw err; // anything else, let it bubble up as a normal error for now
  }
});

// Returns all courses the logged-in student is enrolled in.
// .populate('course') replaces the course's ID with the FULL course
// document — so instead of just an ID, you get the title, price, etc.
exports.getMyEnrollments = catchAsync(async (req, res) => {
  const enrollments = await Enrollment.find({ student: req.user.id }).populate('course');
  sendResponse(res, 200, enrollments);
});