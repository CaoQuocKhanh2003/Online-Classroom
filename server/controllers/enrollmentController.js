const Enrollment = require('../models/Enrollment');
const Course = require('../models/Course');

exports.enrollCourse = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.courseId);
    if (!course || course.status !== 'open') {
      res.status(404);
      throw new Error('Khóa học không tồn tại hoặc đã đóng ghi danh.');
    }

    const existing = await Enrollment.findOne({
      student: req.user._id,
      course: course._id,
    });

    if (existing) {
      res.status(409);
      throw new Error('Bạn đã ghi danh vào khóa học này rồi.');
    }

    const enrollment = await Enrollment.create({
      student: req.user._id,
      course: course._id,
    });

    res.status(201).json(enrollment);
  } catch (error) {
    next(error);
  }
};

exports.getMyEnrollments = async (req, res, next) => {
  try {
    const enrollments = await Enrollment.find({ student: req.user._id })
      .populate({
        path: 'course',
        populate: { path: 'teacher', select: 'name email' },
      })
      .sort({ enrolledAt: -1 });

    res.json(enrollments);
  } catch (error) {
    next(error);
  }
};

exports.getCourseStudents = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.courseId);
    if (!course) {
      res.status(404);
      throw new Error('Không tìm thấy khóa học.');
    }

    if (course.teacher.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      res.status(403);
      throw new Error('Bạn không có quyền xem danh sách sinh viên của lớp này.');
    }

    const enrollments = await Enrollment.find({ course: course._id })
      .populate('student', 'name email isLocked')
      .sort({ enrolledAt: -1 });

    res.json(enrollments);
  } catch (error) {
    next(error);
  }
};

exports.markMaterialCompleted = async (req, res, next) => {
  try {
    const { courseId, materialId } = req.params;
    const course = await Course.findById(courseId);
    const enrollment = await Enrollment.findOne({
      student: req.user._id,
      course: courseId,
    });

    if (!course || !enrollment) {
      res.status(404);
      throw new Error('Không tìm thấy thông tin ghi danh khóa học.');
    }

    if (!enrollment.completedMaterials.some((id) => id.toString() === materialId)) {
      enrollment.completedMaterials.push(materialId);
    }

    const total = course.materials.length || 1;
    enrollment.progress = Math.min(
      100,
      Math.round((enrollment.completedMaterials.length / total) * 100)
    );

    await enrollment.save();
    res.json(enrollment);
  } catch (error) {
    next(error);
  }
};
