// Every controller needs to send back { status: 'success', data: ... } —
// instead of typing that shape in every single route handler (redundant,
// and easy to make inconsistent), we write it ONCE here and reuse it everywhere.
const sendResponse = (res, statusCode, data) => {
  res.status(statusCode).json({ status: 'success', data });
};

module.exports = sendResponse;
