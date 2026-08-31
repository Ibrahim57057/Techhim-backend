const Question = require("../models/questionModel");
const sendResponse = require("../utils/sendResponse");
const catchAsync = require("../utils/catchAsync");

// Any logged-in student (or instructor) can ask a question on a course
exports.askQuestion = catchAsync(async (req, res) => {
  const question = await Question.create({
    course: req.body.courseId,
    student: req.user.id,
    title: req.body.title,
    content: req.body.content,
  });

  sendResponse(res, 201, question);
});

// Get every question for one specific course, newest first.
// .populate() on both the question's author AND each answer's author,
// so the frontend gets real names instead of just IDs.
exports.getQuestionsForCourse = catchAsync(async (req, res) => {
  const questions = await Question.find({ course: req.params.courseId })
    .sort("-createdAt")
    .populate("student", "name")
    .populate("answers.author", "name");

  sendResponse(res, 200, questions);
});

// Push a new answer into an EXISTING question's answers array.
// Notice: we're not creating a new document, we're updating one that
// already exists — adding to its array.
exports.answerQuestion = catchAsync(async (req, res) => {
  const question = await Question.findById(req.params.id);

  if (!question) {
    return res
      .status(404)
      .json({ status: "fail", message: "No question found." });
  }

  question.answers.push({
    author: req.user.id,
    content: req.body.content,
  });

  await question.save();
  sendResponse(res, 201, question);
});
