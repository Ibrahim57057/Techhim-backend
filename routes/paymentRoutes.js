const express = require("express");
const paymentController = require("../controllers/paymentController");
const { protect, restrictTo } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect);
router.post("/initialize", paymentController.initializePayment);
router.get("/verify/:reference", paymentController.verifyPayment);
router.get("/", restrictTo("admin"), paymentController.getAllPayments);
router.patch(
  "/:id/refund",
  restrictTo("admin"),
  paymentController.refundPayment,
);

module.exports = router;
