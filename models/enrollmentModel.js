const mongoose = require("mongoose");

const enrollmentSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: [true, "An enrollment must belong to a student"],
  },
  course: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Course",
    required: [true, "An enrollment must belong to a course"],
  },
  progressPercent: {
    type: Number,
    default: 0,
    min: 0,
    max: 100,
  },
  paymentStatus: {
    type: String,
    enum: ["pending", "paid"],
    default: "pending", // a student can enroll before paying, but shouldn't access content until paid
  },
  enrolledAt: {
    type: Date,
    default: Date.now, // automatically set to "right now" if not provided
  },
});

// This is important: it prevents the SAME student from enrolling in the
// SAME course twice. MongoDB will reject a duplicate combination.
enrollmentSchema.index({ student: 1, course: 1 }, { unique: true });

module.exports = mongoose.model("Enrollment", enrollmentSchema);
