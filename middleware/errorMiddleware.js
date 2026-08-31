module.exports = (err, req, res, next) => {
  console.error("ERROR 💥", err);

  // Mongoose "invalid ID format" errors get a clean, specific message
  if (err.name === "CastError") {
    return res
      .status(400)
      .json({ status: "fail", message: `Invalid ID: ${err.value}` });
  }

  // Mongoose validation errors (e.g. missing required field)
  if (err.name === "ValidationError") {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res
      .status(400)
      .json({ status: "fail", message: messages.join(". ") });
  }

  // Duplicate key errors (e.g. email already exists, or double enrollment)
  if (err.code === 11000) {
    return res
      .status(400)
      .json({
        status: "fail",
        message: "Duplicate value — this already exists.",
      });
  }

  // Anything else: don't leak internal details, just a generic message
  res
    .status(500)
    .json({ status: "error", message: "Something went wrong on our end." });
};
