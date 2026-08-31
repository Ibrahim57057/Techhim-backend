const express = require("express");
const assessmentController = require("../controllers/assessmentController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect);
router.post("/", assessmentController.createAssessment);
router.post("/submit", assessmentController.submitAssessment);

module.exports = router;
