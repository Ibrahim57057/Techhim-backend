const express = require("express");
const analyticsController = require("../controllers/analyticsController");
const { protect, restrictTo } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect);
router.get(
  "/my-stats",
  restrictTo("instructor"),
  analyticsController.getMyStats,
);

module.exports = router;
