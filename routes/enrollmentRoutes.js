const express = require('express');
const enrollmentController = require('../controllers/enrollmentController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// Every enrollment route requires login — router.use() applies
// "protect" to every route defined AFTER this line in this file.
router.use(protect);

router.post('/', enrollmentController.enrollInCourse);
router.get('/my-courses', enrollmentController.getMyEnrollments);

module.exports = router;