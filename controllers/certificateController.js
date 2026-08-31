const Certificate = require('../models/certificateModel');
const sendResponse = require('../utils/sendResponse');
const catchAsync = require('../utils/catchAsync');

// PUBLIC — no login required. Anyone with a certificate ID can check it's real.
exports.verifyCertificate = catchAsync(async (req, res) => {
  const certificate = await Certificate.findOne({ certificateId: req.params.certificateId })
    .populate('student', 'name') // only expose the name, nothing private like email
    .populate('course', 'title');

  if (!certificate) {
    return res.status(404).json({
      status: 'fail',
      message: 'No certificate found with that ID. It may be invalid.',
    });
  }

  sendResponse(res, 200, {
    valid: true,
    studentName: certificate.student.name,
    courseTitle: certificate.course.title,
    score: certificate.score,
    issuedAt: certificate.issuedAt,
    certificateId: certificate.certificateId,
  });
});