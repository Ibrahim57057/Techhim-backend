const User = require('../models/userModel');
const sendResponse = require('../utils/sendResponse');
const catchAsync = require('../utils/catchAsync');

// Admin only: see every user account
exports.getAllUsers = catchAsync(async (req, res) => {
  const users = await User.find();
  sendResponse(res, 200, users);
});

// Admin only: permanently remove a user account
exports.deleteUser = catchAsync(async (req, res) => {
  const user = await User.findByIdAndDelete(req.params.id);

  if (!user) {
    return res.status(404).json({ status: 'fail', message: 'No user found with that ID.' });
  }

  // 204 = "No Content" — the correct status for a successful delete,
  // since there's nothing meaningful left to send back
  res.status(204).json({ status: 'success', data: null });
});

// Any logged-in user: update YOUR OWN name/email (not password, not role)
exports.updateMe = catchAsync(async (req, res) => {
  const updatedUser = await User.findByIdAndUpdate(
    req.user.id,
    { name: req.body.name, email: req.body.email },
    { new: true, runValidators: true } // "new: true" returns the UPDATED doc, not the old one
  );

  sendResponse(res, 200, updatedUser);
});