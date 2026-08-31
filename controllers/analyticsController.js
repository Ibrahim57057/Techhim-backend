const Course = require("../models/courseModel");
const Enrollment = require("../models/enrollmentModel");
const Payment = require("../models/paymentModel");
const sendResponse = require("../utils/sendResponse");
const catchAsync = require("../utils/catchAsync");

exports.getMyStats = catchAsync(async (req, res) => {
  // Step 1: find every course this instructor owns
  const courses = await Course.find({ instructor: req.user.id });
  const courseIds = courses.map((c) => c._id.toString());

  // Step 2: find every enrollment across all of those courses
  const enrollments = await Enrollment.find({ course: { $in: courseIds } });

  // Payments only reference an ENROLLMENT, not a course directly — so we
  // build a quick lookup table: "given this enrollment, which course was it for?"
  const enrollmentToCourse = {};
  enrollments.forEach((e) => {
    enrollmentToCourse[e._id.toString()] = e.course.toString();
  });

  const enrollmentIds = enrollments.map((e) => e._id);
  const payments = await Payment.find({
    enrollment: { $in: enrollmentIds },
    status: "success",
  });

  // Step 3: build a per-course summary object, starting everyone at zero
  const perCourse = {};
  courses.forEach((course) => {
    perCourse[course._id.toString()] = {
      title: course.title,
      totalStudents: 0,
      totalRevenue: 0,
      averageProgress: 0,
    };
  });

  // Step 4: count students and sum progress per course
  enrollments.forEach((e) => {
    const courseId = e.course.toString();
    if (perCourse[courseId]) {
      perCourse[courseId].totalStudents += 1;
      perCourse[courseId].averageProgress += e.progressPercent;
    }
  });

  // Turn the summed progress into an actual average (divide by student count)
  Object.values(perCourse).forEach((stat) => {
    if (stat.totalStudents > 0) {
      stat.averageProgress = Math.round(
        stat.averageProgress / stat.totalStudents,
      );
    }
  });

  // Step 5: add up revenue per course, using the lookup table from Step 2
  let totalRevenue = 0;
  payments.forEach((p) => {
    const courseId = enrollmentToCourse[p.enrollment.toString()];
    if (courseId && perCourse[courseId]) {
      perCourse[courseId].totalRevenue += p.amount;
      totalRevenue += p.amount;
    }
  });

  sendResponse(res, 200, {
    totalCourses: courses.length,
    totalRevenue,
    courses: Object.values(perCourse),
  });
});
