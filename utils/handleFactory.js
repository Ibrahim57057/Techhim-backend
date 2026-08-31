const catchAsync = require("./catchAsync");
const sendResponse = require("./sendResponse");

exports.getAll = (Model) =>
  catchAsync(async (req, res) => {
    const docs = await Model.find();
    sendResponse(res, 200, docs);
  });

exports.getOne = (Model) =>
  catchAsync(async (req, res) => {
    const doc = await Model.findById(req.params.id);

    if (!doc) {
      return res
        .status(404)
        .json({ status: "fail", message: "No document found with that ID" });
    }

    sendResponse(res, 200, doc);
  });

exports.createOne = (Model) =>
  catchAsync(async (req, res) => {
    const doc = await Model.create(req.body);
    sendResponse(res, 201, doc);
  });
