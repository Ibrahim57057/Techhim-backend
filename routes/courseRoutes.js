const express = require("express");
const courseController = require("../controllers/courseController");
const {
  protect,
  restrictTo,
  optionalAuth,
} = require("../middleware/authMiddleware");

const router = express.Router();

// .route('/') groups GET and POST for the same path (/courses) together,
// instead of writing router.get('/courses', ...) and router.post('/courses', ...) separately.
router
  .route("/")
  .get(optionalAuth, courseController.getAllCourses)
  .post(
    protect,
    restrictTo("instructor", "admin"),
    courseController.createCourse,
  );

router.route("/:id").get(courseController.getCourse);
router.patch(
  "/:id/submit-for-review",
  protect,
  restrictTo("instructor"),
  courseController.submitForReview,
);
router.patch(
  "/:id/review",
  protect,
  restrictTo("admin"),
  courseController.reviewCourse,
);

module.exports = router;
