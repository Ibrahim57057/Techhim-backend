const express = require("express");
const questionController = require("../controllers/questionController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect); // every Q&A action requires being logged in

router.post("/", questionController.askQuestion);
router.get("/course/:courseId", questionController.getQuestionsForCourse);
router.post("/:id/answer", questionController.answerQuestion);

module.exports = router;
