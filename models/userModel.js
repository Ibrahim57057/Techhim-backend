const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, "Please tell us your name"],
  },
  email: {
    type: String,
    required: [true, "Please provide your email"],
    unique: true, // no two users can share an email
    lowercase: true, // stores 'Blessing@Example.com' as 'blessing@example.com'
  },
  role: {
    type: String,
    enum: ["student", "instructor", "admin"], // only these 3 values are allowed
    default: "student", // anyone who signs up normally starts as a student
  },
  password: {
    type: String,
    required: [true, "Please provide a password"],
    minlength: 8,
    select: false, // NEVER included when we fetch a user, unless explicitly asked
  },
  passwordConfirm: {
    type: String,
    required: [true, "Please confirm your password"],
    validate: {
      // Only checks on .create() or .save() — must match `password` exactly
      validator: function (value) {
        return value === this.password;
      },
      message: "Passwords do not match",
    },
  },
  passwordResetToken: String,
  passwordResetExpires: Date,
  emailVerified: {
    type: Boolean,
    default: false,
  },
  emailVerificationToken: String,
  emailVerificationExpires: Date,
});

// This runs automatically right before a user document is saved.
// It replaces the plain-text password with a hashed (scrambled) version.
userSchema.pre("save", async function () {
  // If the password wasn't changed (e.g. just updating a name), skip re-hashing
  if (!this.isModified("password")) return;

  this.password = await bcrypt.hash(this.password, 12); // 12 = hashing strength
  this.passwordConfirm = undefined; // we only needed this to validate, never store it
});

// A reusable instance method: given a login attempt's password and the
// real hashed password from the database, returns true/false.
userSchema.methods.correctPassword = async function (
  candidatePassword,
  userPassword,
) {
  return bcrypt.compare(candidatePassword, userPassword);
};

// Generates a random token, stores a HASHED version on the user,
// and returns the PLAIN version (which would normally be emailed).
userSchema.methods.createPasswordResetToken = function () {
  const resetToken = crypto.randomBytes(32).toString("hex");

  this.passwordResetToken = crypto
    .createHash("sha256")
    .update(resetToken)
    .digest("hex");
  this.passwordResetExpires = Date.now() + 10 * 60 * 1000; // 10 minutes from now

  return resetToken;
};
userSchema.methods.createEmailVerificationToken = function () {
  const verifyToken = crypto.randomBytes(32).toString('hex');

  this.emailVerificationToken = crypto.createHash('sha256').update(verifyToken).digest('hex');
  this.emailVerificationExpires = Date.now() + 24 * 60 * 60 * 1000; // 24 hours

  return verifyToken;
};

module.exports = mongoose.model("User", userSchema);
