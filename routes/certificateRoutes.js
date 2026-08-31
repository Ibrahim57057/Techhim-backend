const express = require("express");
const certificateController = require("../controllers/certificateController");

const router = express.Router();

// Deliberately NO protect middleware here — this must work for
// someone who isn't logged in at all.
router.get("/verify/:certificateId", certificateController.verifyCertificate);

module.exports = router;
