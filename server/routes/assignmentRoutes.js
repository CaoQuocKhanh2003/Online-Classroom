const express = require('express');
const router = express.Router();
const upload = require('../config/multer');
const { protect, authorize } = require('../middleware/authMiddleware');
const {
  createAssignment,
  getCourseAssignments,
  submitAssignment,
  getMySubmissions,
  getAssignmentSubmissions,
  gradeSubmission,
} = require('../controllers/assignmentController');

router.post('/courses/:courseId', protect, authorize('teacher', 'admin'), createAssignment);
router.get('/courses/:courseId', protect, getCourseAssignments);
router.post(
  '/:assignmentId/submit',
  protect,
  authorize('student'),
  upload.single('file'),
  submitAssignment
);
router.get('/submissions/my', protect, authorize('student'), getMySubmissions);
router.get(
  '/:assignmentId/submissions',
  protect,
  authorize('teacher', 'admin'),
  getAssignmentSubmissions
);
router.put(
  '/submissions/:submissionId/grade',
  protect,
  authorize('teacher', 'admin'),
  gradeSubmission
);

module.exports = router;
