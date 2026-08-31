const express = require("express");
const userController = require("../controllers/userController");
const { protect, restrictTo } = require("../middleware/authMiddleware");
const authController = require("../controllers/authController");

const router = express.Router();

router.use(protect); // every route below requires login
router.patch("/update-my-password", authController.updatePassword);
router.patch("/update-me", userController.updateMe);

// Admin-only routes
router.get("/", restrictTo("admin"), userController.getAllUsers);
router.delete("/:id", restrictTo("admin"), userController.deleteUser);

module.exports = router;
