const Course = require("../models/courseModel");
const factory = require("../utils/handleFactory");
const sendResponse = require("../utils/sendResponse");
const catchAsync = require("../utils/catchAsync");

// Plain CRUD — no unique logic here, so we reuse the factory instead of
// writing "find all courses / find one course" by hand.
// Custom instead of the generic factory — visibility depends on WHO is asking,
// which the generic getAll() has no way to know about.
exports.getAllCourses = catchAsync(async (req, res) => {
  let filter = { status: "published" }; // default: what students/public see

  // If a logged-in instructor or admin is asking, show more.
  // (req.user only exists if a valid token was sent — see optionalAuth below)
  if (req.user?.role === "admin") {
    filter = {}; // admin sees everything, any status
  } else if (req.user?.role === "instructor") {
    filter = { $or: [{ status: "published" }, { instructor: req.user.id }] };
  }

  const courses = await Course.find(filter);
  sendResponse(res, 200, courses);
});
exports.getCourse = factory.getOne(Course);

// createCourse is NOT using the factory anymore — it needs something the
// generic version can't do: automatically attach the logged-in user as
// the instructor. This is exactly the case from our earlier discussion:
// genuinely unique logic gets hand-written, not forced into the reusable pattern.
exports.createCourse = catchAsync(async (req, res) => {
  const newCourse = await Course.create({
    title: req.body.title,
    price: req.body.price,
    instructor: req.user.id, // comes from the protect middleware, not the request body
  });

  sendResponse(res, 201, newCourse);
});


// Instructor moves their OWN course from draft/rejected -> pending
exports.submitForReview = catchAsync(async (req, res) => {
  const course = await Course.findById(req.params.id);

  if (!course) {
    return res.status(404).json({ status: 'fail', message: 'No course found.' });
  }
  if (!course.instructor || course.instructor.toString() !== req.user.id) {
    return res.status(403).json({ status: 'fail', message: 'This is not your course.' });
  }
  if (!['draft', 'rejected'].includes(course.status)) {
    return res.status(400).json({ status: 'fail', message: 'Only draft or rejected courses can be submitted.' });
  }

  course.status = 'pending';
  await course.save();
  sendResponse(res, 200, course);
});

// Admin approves or rejects a pending course
exports.reviewCourse = catchAsync(async (req, res) => {
  const { decision } = req.body; // 'approved' or 'rejected'

  if (!['approved', 'rejected'].includes(decision)) {
    return res.status(400).json({ status: 'fail', message: "decision must be 'approved' or 'rejected'." });
  }

  const course = await Course.findById(req.params.id);
  if (!course) {
    return res.status(404).json({ status: 'fail', message: 'No course found.' });
  }
  if (course.status !== 'pending') {
    return res.status(400).json({ status: 'fail', message: 'Only pending courses can be reviewed.' });
  }

  course.status = decision === 'approved' ? 'published' : 'rejected';
  await course.save();
  sendResponse(res, 200, course);
});