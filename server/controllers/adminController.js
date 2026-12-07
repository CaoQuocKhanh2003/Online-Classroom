const User = require('../models/User');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');

exports.getAllUsers = async (_req, res, next) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    next(error);
  }
};

exports.toggleUserLock = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      res.status(404);
      throw new Error('Không tìm thấy người dùng.');
    }

    if (user._id.toString() === req.user._id.toString()) {
      res.status(400);
      throw new Error('Không thể tự khóa tài khoản quản trị đang đăng nhập.');
    }

    user.isLocked = !user.isLocked;
    await user.save();

    res.json({
      message: user.isLocked ? 'Đã khóa tài khoản thành công.' : 'Đã mở khóa tài khoản thành công.',
      user,
    });
  } catch (error) {
    next(error);
  }
};

exports.getSystemStats = async (_req, res, next) => {
  try {
    const [totalUsers, totalCourses, totalEnrollments, lockedUsers] = await Promise.all([
      User.countDocuments(),
      Course.countDocuments(),
      Enrollment.countDocuments(),
      User.countDocuments({ isLocked: true }),
    ]);

    res.json({ totalUsers, totalCourses, totalEnrollments, lockedUsers });
  } catch (error) {
    next(error);
  }
};

exports.getAllCoursesAdmin = async (_req, res, next) => {
  try {
    const courses = await Course.find()
      .populate('teacher', 'name email')
      .sort({ createdAt: -1 });
    res.json(courses);
  } catch (error) {
    next(error);
  }
};
