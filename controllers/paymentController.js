const Payment = require("../models/paymentModel");
const Enrollment = require("../models/enrollmentModel");
const Course = require("../models/courseModel");
const sendResponse = require("../utils/sendResponse");
const catchAsync = require("../utils/catchAsync");

// STEP 1 of real payments: ask Paystack for a checkout link.
// Node 18+ has "fetch" built in — no extra package needed to call an API.
exports.initializePayment = catchAsync(async (req, res) => {
  const { enrollmentId } = req.body;

  const enrollment = await Enrollment.findOne({
    _id: enrollmentId,
    student: req.user.id,
  });
  if (!enrollment) {
    return res
      .status(404)
      .json({ status: "fail", message: "Enrollment not found." });
  }

  const course = await Course.findById(enrollment.course);

  // Paystack works in kobo (the smallest currency unit), so multiply Naira by 100
  const amountInKobo = course.price * 100;

  const paystackRes = await fetch(
    "https://api.paystack.co/transaction/initialize",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: req.user.email,
        amount: amountInKobo,
      }),
    },
  );

  const paystackData = await paystackRes.json();

  if (!paystackData.status) {
    return res
      .status(400)
      .json({ status: "fail", message: "Could not start payment." });
  }

  // Record a PENDING payment now — we'll update it to 'success' only
  // after verify() confirms it really happened.
  const payment = await Payment.create({
    user: req.user.id,
    enrollment: enrollment._id,
    amount: course.price,
    status: "pending",
    reference: paystackData.data.reference, // Paystack's unique ID for this transaction
  });

  res.status(200).json({
    status: "success",
    data: {
      authorizationUrl: paystackData.data.authorization_url, // send the student here to actually pay
      payment,
    },
  });
});

// STEP 2 of real payments: confirm with Paystack directly whether it succeeded.
exports.verifyPayment = catchAsync(async (req, res) => {
  const { reference } = req.params;

  const paystackRes = await fetch(
    `https://api.paystack.co/transaction/verify/${reference}`,
    {
      headers: { Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}` },
    },
  );

  const paystackData = await paystackRes.json();

  const payment = await Payment.findOne({ reference });
  if (!payment) {
    return res
      .status(404)
      .json({ status: "fail", message: "Payment record not found." });
  }

  if (paystackData.data.status === "success") {
    payment.status = "success";
    await payment.save();

    const enrollment = await Enrollment.findById(payment.enrollment);
    enrollment.paymentStatus = "paid";
    await enrollment.save();
  } else {
    payment.status = "failed";
    await payment.save();
  }

  sendResponse(res, 200, payment);
});

// Admin issues a refund: marks the payment refunded AND revokes course access
exports.refundPayment = catchAsync(async (req, res) => {
  const payment = await Payment.findById(req.params.id);

  if (!payment) {
    return res
      .status(404)
      .json({ status: "fail", message: "No payment found." });
  }
  if (payment.status !== "success") {
    return res
      .status(400)
      .json({
        status: "fail",
        message: "Only successful payments can be refunded.",
      });
  }

  payment.status = "refunded";
  await payment.save();

  // Revoke access: flip the linked enrollment back to unpaid
  const enrollment = await Enrollment.findById(payment.enrollment);
  if (enrollment) {
    enrollment.paymentStatus = "pending";
    await enrollment.save();
  }

  sendResponse(res, 200, payment);
});

// Admin: see every payment across the whole platform, newest first
exports.getAllPayments = catchAsync(async (req, res) => {
  const payments = await Payment.find()
    .sort("-createdAt")
    .populate("user", "name email");
  sendResponse(res, 200, payments);
});
