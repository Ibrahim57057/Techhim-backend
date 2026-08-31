// Wraps any async controller so that if it throws/rejects, the error
// gets passed to Express's error-handling middleware automatically —
// instead of the request just hanging forever with no response.
module.exports = (fn) => (req, res, next) => {
  fn(req, res, next).catch(next);
};