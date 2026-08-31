const Assessment = require("../models/assessmentModel");
const Submission = require("../models/submissionModel");
const Certificate = require("../models/certificateModel");
const crypto = require("crypto");
const sendResponse = require("../utils/sendResponse");
const catchAsync = require("../utils/catchAsync");

// Instructor creates the quiz for their course
exports.createAssessment = catchAsync(async (req, res) => {
  const assessment = await Assessment.create({
    course: req.body.courseId,
    questions: req.body.questions, // array of { prompt, options, correctOptionIndex }
  });

  sendResponse(res, 201, assessment);
});

// Student submits their answers — this is where scoring AND
// certificate issuance both happen.
exports.submitAssessment = catchAsync(async (req, res) => {
  const { assessmentId, answers } = req.body; // answers = array of selected option indexes

  const assessment = await Assessment.findById(assessmentId);
  if (!assessment) {
    return res
      .status(404)
      .json({ status: "fail", message: "No assessment found." });
  }

  // Calculate the score: count how many answers match the correct index
  let correctCount = 0;
  assessment.questions.forEach((question, i) => {
    if (answers[i] === question.correctOptionIndex) correctCount++;
  });
  const score = Math.round((correctCount / assessment.questions.length) * 100);

  const submission = await Submission.create({
    assessment: assessmentId,
    student: req.user.id,
    score,
  });

  const passed = score >= assessment.passingScore;
  let certificate = null;

  // ONLY issue a certificate if they actually passed
  if (passed) {
    // findOneAndUpdate with upsert:true means "update if it exists,
    // otherwise create it" — this prevents ever creating TWO certificates
    // for the same student+course, even if they pass the quiz twice.
    certificate = await Certificate.findOneAndUpdate(
      { student: req.user.id, course: assessment.course },
      {
        $set: { score },
        $setOnInsert: { certificateId: "TH26-" + crypto.randomBytes(4).toString("hex").toUpperCase() },
      },
      { returnDocument: "after", upsert: true, setDefaultsOnInsert: true },
    );
  }

  res.status(201).json({
    status: "success",
    data: { submission, passed, certificate },
  });
});
