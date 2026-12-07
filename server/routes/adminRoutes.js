const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/authMiddleware');
const {
  getAllUsers,
  toggleUserLock,
  getSystemStats,
  getAllCoursesAdmin,
} = require('../controllers/adminController');

router.use(protect, authorize('admin'));
router.get('/stats', getSystemStats);
router.get('/users', getAllUsers);
router.patch('/users/:id/lock', toggleUserLock);
router.get('/courses', getAllCoursesAdmin);

module.exports = router;
