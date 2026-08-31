const User = require("../models/userModel");
const { createSendToken } = require("../utils/authToken");
const crypto = require("crypto");
const catchAsync = require("../utils/catchAsync");

exports.signup = catchAsync(async (req, res) => {
  const newUser = await User.create({
    name: req.body.name,
    email: req.body.email,
    password: req.body.password,
    passwordConfirm: req.body.passwordConfirm,
  });

  const verifyToken = newUser.createEmailVerificationToken();
  await newUser.save({ validateBeforeSave: false });

  createSendToken(newUser, 201, res);

  // NOTE: this line runs AFTER the response above already went out.
  // We're logging it purely so you can grab it for testing — in a real
  // app this would be handed to an email service instead of console.log.
  console.log("📧 Email verification token (would be emailed):", verifyToken);
});

exports.login = catchAsync(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res
      .status(400)
      .json({ status: "fail", message: "Please provide email and password" });
  }

  // .select('+password') is needed because our schema hides password by default
  const user = await User.findOne({ email }).select("+password");

  // Deliberately vague error message — never reveal WHICH part was wrong
  // (email vs password), or attackers could figure out which emails are real.
  if (!user || !(await user.correctPassword(password, user.password))) {
    return res
      .status(401)
      .json({ status: "fail", message: "Incorrect email or password" });
  }

  createSendToken(user, 200, res);
});

exports.forgotPassword = catchAsync(async (req, res) => {
  const user = await User.findOne({ email: req.body.email });

  if (!user) {
    return res
      .status(404)
      .json({ status: "fail", message: "No user found with that email." });
  }

  const resetToken = user.createPasswordResetToken();
  await user.save({ validateBeforeSave: false }); // skip re-checking passwordConfirm etc.

  // NORMALLY this token would be emailed, not returned in the response.
  // We don't have an email service set up yet, so we return it directly
  // for now, purely so we can test the flow. Remove this before going live.
  res.status(200).json({
    status: "success",
    message: "Reset token generated (would normally be emailed).",
    resetToken,
  });
});

exports.resetPassword = catchAsync(async (req, res) => {
  // Hash the token from the URL the same way we hashed it when storing it,
  // so we can compare them
  const hashedToken = crypto
    .createHash("sha256")
    .update(req.params.token)
    .digest("hex");

  const user = await User.findOne({
    passwordResetToken: hashedToken,
    passwordResetExpires: { $gt: Date.now() }, // must not be expired
  });

  if (!user) {
    return res
      .status(400)
      .json({ status: "fail", message: "Token is invalid or has expired." });
  }

  user.password = req.body.password;
  user.passwordConfirm = req.body.passwordConfirm;
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;
  await user.save(); // this re-triggers our pre('save') hook, so the new password gets hashed

  createSendToken(user, 200, res); // log them straight in with a fresh token
});

exports.verifyEmail = catchAsync(async (req, res) => {
  const hashedToken = crypto
    .createHash("sha256")
    .update(req.params.token)
    .digest("hex");

  const user = await User.findOne({
    emailVerificationToken: hashedToken,
    emailVerificationExpires: { $gt: Date.now() },
  });

  if (!user) {
    return res
      .status(400)
      .json({ status: "fail", message: "Token is invalid or has expired." });
  }

  user.emailVerified = true;
  user.emailVerificationToken = undefined;
  user.emailVerificationExpires = undefined;
  await user.save({ validateBeforeSave: false });

  res
    .status(200)
    .json({ status: "success", message: "Email verified successfully!" });
});

exports.updatePassword = catchAsync(async (req, res) => {
  // req.user comes from the "protect" middleware — they're already logged in
  const user = await User.findById(req.user.id).select("+password");

  // Confirm they actually know their CURRENT password before allowing a change
  const isCorrect = await user.correctPassword(
    req.body.currentPassword,
    user.password,
  );
  if (!isCorrect) {
    return res
      .status(401)
      .json({ status: "fail", message: "Your current password is incorrect." });
  }

  user.password = req.body.newPassword;
  user.passwordConfirm = req.body.newPasswordConfirm;
  await user.save(); // triggers our pre('save') hook, so it gets hashed automatically

  createSendToken(user, 200, res); // log them in fresh with a new token
});
