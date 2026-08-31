const mongoose = require("mongoose");
const crypto = require("crypto"); // built into Node — no install needed

const certificateSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  course: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Course",
    required: true,
  },
  certificateId: {
    type: String,
    unique: true,
  },
  score: {
    type: Number,
    required: true,
  },
  issuedAt: {
    type: Date,
    default: Date.now,
  },
});

// One certificate per student per course — can't earn the same one twice
certificateSchema.index({ student: 1, course: 1 }, { unique: true });

// Runs automatically before saving, ONLY if certificateId isn't set yet.
// Generates something like "TH26-9F3A2B1C" — random and hard to guess/fake.
certificateSchema.pre("save", function (next) {
  if (!this.certificateId) {
    this.certificateId =
      "TH26-" + crypto.randomBytes(4).toString("hex").toUpperCase();
  }
  next();
});

module.exports = mongoose.model("Certificate", certificateSchema);
