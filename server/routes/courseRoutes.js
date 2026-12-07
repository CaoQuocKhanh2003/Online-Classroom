const express = require('express');
const router = express.Router();
const upload = require('../config/multer');
const { protect, authorize } = require('../middleware/authMiddleware');
const {
  getCourses,
  getTeacherCourses,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse,
  addMaterial,
  deleteMaterial,
} = require('../controllers/courseController');

router.get('/', getCourses);
router.get('/mine', protect, authorize('teacher', 'admin'), getTeacherCourses);
router.get('/:id', protect, getCourseById);
router.post('/', protect, authorize('teacher', 'admin'), createCourse);
router.put('/:id', protect, authorize('teacher', 'admin'), updateCourse);
router.delete('/:id', protect, authorize('teacher', 'admin'), deleteCourse);
router.post(
  '/:id/materials',
  protect,
  authorize('teacher', 'admin'),
  upload.single('file'),
  addMaterial
);
router.delete(
  '/:id/materials/:materialId',
  protect,
  authorize('teacher', 'admin'),
  deleteMaterial
);

module.exports = router;
