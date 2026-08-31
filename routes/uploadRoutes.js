const express = require("express");
const upload = require("../middleware/upload");
const uploadController = require("../controllers/uploadController");
const { protect, restrictTo } = require("../middleware/authMiddleware");

const router = express.Router();

// upload.single('video') means: expect ONE file, sent under the field name "video"
router.post(
  "/video",
  protect,
  restrictTo("instructor", "admin"),
  upload.single("video"),
  uploadController.uploadVideo,
);

module.exports = router;
