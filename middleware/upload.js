const multer = require("multer");
const { CloudinaryStorage } = require("multer-storage-cloudinary");
const cloudinary = require("../config/cloudinary");

// Instead of saving the file to our own server's disk, this sends it
// STRAIGHT to Cloudinary as it comes in.
const storage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: "techhim-videos",
    resource_type: "video", // tells Cloudinary this isn't an image
  },
});

module.exports = multer({
  storage,
  limits: { fileSize: 100 * 1024 * 1024 }, // 100MB max — reject anything bigger
});
