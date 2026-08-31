const mongoose = require("mongoose");

const assessmentSchema = new mongoose.Schema({
  course: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Course",
    required: [true, "An assessment must belong to a course"],
  },
  passingScore: {
    type: Number,
    default: 75, // our platform-wide rule from the SRS
  },
  questions: [
    {
      prompt: { type: String, required: true },
      options: [String], // e.g. ["Paris", "London", "Berlin", "Rome"]
      correctOptionIndex: { type: Number, required: true }, // e.g. 0 means "Paris" is correct
    },
  ],
});

module.exports = mongoose.model("Assessment", assessmentSchema);
