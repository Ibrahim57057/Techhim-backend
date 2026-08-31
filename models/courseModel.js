const mongoose = require("mongoose");

// A schema defines the SHAPE of a course document, and validation rules.
const courseSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, "A course must have a title"], // this message shows if it's missing
  },
  price: {
    type: Number,
    required: [true, "A course must have a price"],
    min: [0, "Price cannot be negative"],
  },
  // Stores the _id of the User who created this course.
  // "ref: 'User'" tells Mongoose which model this ID points to,
  // which is what lets us later "populate" it into the full user object.
  instructor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: [true, "A course must have an instructor"],
  },
  status: {
    type: String,
    enum: ["draft", "pending", "published", "rejected"],
    default: "draft", // every new course starts hidden from students
  },
});

// mongoose.model() turns the schema into something we can actually use
// to create/find/update/delete documents in MongoDB.
// 'Course' here becomes the 'courses' collection in your database automatically.
module.exports = mongoose.model("Course", courseSchema);
