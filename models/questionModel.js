const mongoose = require('mongoose');

// A question is posted on a course by a student, and instructors (or other
// students) answer it. Answers live INSIDE the question as a sub-document
// array, so we never create a separate "Answer" collection.
const questionSchema = new mongoose.Schema(
  {
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      required: [true, 'A question must belong to a course'],
    },
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'A question must have an author'],
    },
    title: {
      type: String,
      required: [true, 'A question must have a title'],
    },
    content: {
      type: String,
      required: [true, 'A question must have content'],
    },
    answers: [
      {
        author: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
          required: [true, 'An answer must have an author'],
        },
        content: {
          type: String,
          required: [true, 'An answer must have content'],
        },
        createdAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
  },
  {
    timestamps: true, // adds createdAt/updatedAt — used by the sort below
  },
);

module.exports = mongoose.model('Question', questionSchema);
