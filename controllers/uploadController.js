exports.uploadVideo = (req, res) => {
  if (!req.file) {
    return res
      .status(400)
      .json({ status: "fail", message: "No file was uploaded." });
  }

  // multer-storage-cloudinary attaches the real Cloudinary URL here
  res.status(200).json({ status: "success", data: { url: req.file.path } });
};
