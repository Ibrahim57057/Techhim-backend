const express = require("express");
const moduleController = require("../controllers/moduleController");
const { protect, restrictTo } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect);

router.post("/", restrictTo("instructor", "admin"), moduleController.addModule);
router.get("/course/:courseId", moduleController.getModulesForCourse);
router.patch(
  "/:id/recording",
  restrictTo("instructor", "admin"),
  moduleController.addRecording,
);

module.exports = router;
