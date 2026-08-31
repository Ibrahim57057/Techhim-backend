const mongoose = require("mongoose");

const moduleSchema = new mongoose.Schema({
  course: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Course",
    required: [true, "A module must belong to a course"],
  },
  title: {
    type: String,
    required: [true, "A module must have a title"],
  },
  order: {
    type: Number,
    required: [true, "A module must have an order (e.g. 1, 2, 3...)"],
  },
  type: {
    type: String,
    enum: ["video", "document", "live-session"],
    required: [true, "A module must have a type"],
  },
    contentUrl: {
    type: String,
    required: [true, 'A module must have a content link'],
  },
  scheduledAt: {
    type: Date, // only meaningful when type is 'live-session'
  },
  recordingUrl: {
    type: String, // filled in AFTER a live session happens, if a recording exists
  },
});

module.exports = mongoose.model("Module", moduleSchema);
