const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/authMiddleware');
const {
  enrollCourse,
  getMyEnrollments,
  getCourseStudents,
  markMaterialCompleted,
} = require('../controllers/enrollmentController');

router.post('/courses/:courseId/enroll', protect, authorize('student'), enrollCourse);
router.get('/my', protect, authorize('student'), getMyEnrollments);
router.get('/courses/:courseId/students', protect, authorize('teacher', 'admin'), getCourseStudents);
router.patch(
  '/courses/:courseId/materials/:materialId/complete',
  protect,
  authorize('student'),
  markMaterialCompleted
);

module.exports = router;
