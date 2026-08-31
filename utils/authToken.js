const jwt = require('jsonwebtoken');

// Creates a signed token containing the user's ID.
// Anyone holding this token is trusted to BE that user, until it expires.
const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN });

// Both signup AND login need to do the exact same final steps:
// create a token, hide the password, send the response. Writing this once
// here means we never duplicate that logic between the two.
const createSendToken = (user, statusCode, res) => {
  const token = signToken(user._id);
  user.password = undefined; // don't send the hash back, even though it's already scrambled

  res.status(statusCode).json({
    status: 'success',
    token,
    data: { user },
  });
};

module.exports = { signToken, createSendToken };
