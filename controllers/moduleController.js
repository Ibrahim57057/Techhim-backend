const Module = require("../models/moduleModel");
const Course = require("../models/courseModel");
const Enrollment = require("../models/enrollmentModel");
const sendResponse = require("../utils/sendResponse");
const catchAsync = require("../utils/catchAsync");

// Instructor adds a module to their OWN course
exports.addModule = catchAsync(async (req, res) => {
  const course = await Course.findById(req.body.courseId);

  if (!course) {
    return res
      .status(404)
      .json({ status: "fail", message: "No course found." });
  }
  if (!course.instructor || course.instructor.toString() !== req.user.id) {
    return res
      .status(403)
      .json({ status: "fail", message: "This is not your course." });
  }

  const module = await Module.create({
    course: req.body.courseId,
    title: req.body.title,
    order: req.body.order,
    type: req.body.type,
    contentUrl: req.body.contentUrl,
  });

  sendResponse(res, 201, module);
});

// THIS is the actual access-control logic: only someone who has
// PAID for this course is allowed to see its content links.
exports.getModulesForCourse = catchAsync(async (req, res) => {
  const enrollment = await Enrollment.findOne({
    student: req.user.id,
    course: req.params.courseId,
    paymentStatus: "paid",
  });

  const course = await Course.findById(req.params.courseId);
  const isOwningInstructor =
    course && course.instructor && course.instructor.toString() === req.user.id;

  if (!enrollment && !isOwningInstructor && req.user.role !== "admin") {
    return res.status(403).json({
      status: "fail",
      message:
        "You must be enrolled and have paid to access this course content.",
    });
  }

  const modules = await Module.find({ course: req.params.courseId }).sort(
    "order",
  );
  sendResponse(res, 200, modules);
});

// Instructor comes back after a live class happened and attaches the recording
exports.addRecording = catchAsync(async (req, res) => {
  const module = await Module.findById(req.params.id);

  if (!module) {
    return res.status(404).json({ status: 'fail', message: 'No module found.' });
  }

  const course = await Course.findById(module.course);
  if (!course.instructor || course.instructor.toString() !== req.user.id) {
    return res.status(403).json({ status: 'fail', message: 'This is not your course.' });
  }

  module.recordingUrl = req.body.recordingUrl;
  await module.save();

  sendResponse(res, 200, module);
});