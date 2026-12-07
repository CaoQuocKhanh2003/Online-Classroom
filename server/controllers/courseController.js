const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const Assignment = require('../models/Assignment');
const Submission = require('../models/Submission');

exports.getCourses = async (req, res, next) => {
  try {
    const { category, search, status } = req.query;
    const filter = {};
    if (category) filter.category = category;
    if (status) filter.status = status;
    else if (!req.user || req.user.role === 'student') filter.status = 'open';

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { code: { $regex: search, $options: 'i' } },
      ];
    }

    const courses = await Course.find(filter)
      .populate('teacher', 'name email')
      .sort({ createdAt: -1 });

    res.json(courses);
  } catch (error) {
    next(error);
  }
};

exports.getTeacherCourses = async (req, res, next) => {
  try {
    const courses = await Course.find({ teacher: req.user._id })
      .populate('teacher', 'name email')
      .sort({ createdAt: -1 });
    res.json(courses);
  } catch (error) {
    next(error);
  }
};

exports.getCourseById = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id).populate('teacher', 'name email');
    if (!course) {
      res.status(404);
      throw new Error('Không tìm thấy khóa học.');
    }

    const assignments = await Assignment.find({ course: course._id }).sort({ dueDate: 1 });
    res.json({ course, assignments });
  } catch (error) {
    next(error);
  }
};

exports.createCourse = async (req, res, next) => {
  try {
    const { title, code, description, category, status } = req.body;
    const course = await Course.create({
      title,
      code,
      description,
      category: category || 'Công nghệ thông tin',
      status: status || 'open',
      teacher: req.user._id,
    });
    res.status(201).json(course);
  } catch (error) {
    next(error);
  }
};

exports.updateCourse = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      res.status(404);
      throw new Error('Không tìm thấy khóa học.');
    }

    if (course.teacher.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      res.status(403);
      throw new Error('Bạn không có quyền chỉnh sửa khóa học này.');
    }

    const fields = ['title', 'code', 'description', 'category', 'status'];
    fields.forEach((field) => {
      if (req.body[field] !== undefined) course[field] = req.body[field];
    });

    const updated = await course.save();
    res.json(updated);
  } catch (error) {
    next(error);
  }
};

exports.deleteCourse = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      res.status(404);
      throw new Error('Không tìm thấy khóa học.');
    }

    if (course.teacher.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      res.status(403);
      throw new Error('Bạn không có quyền xóa khóa học này.');
    }

    const assignmentIds = await Assignment.find({ course: course._id }).distinct('_id');
    await Submission.deleteMany({ assignment: { $in: assignmentIds } });
    await Enrollment.deleteMany({ course: course._id });
    await Assignment.deleteMany({ course: course._id });
    await course.deleteOne();

    res.json({ message: 'Đã xóa khóa học thành công.' });
  } catch (error) {
    next(error);
  }
};

exports.addMaterial = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      res.status(404);
      throw new Error('Không tìm thấy khóa học.');
    }

    if (course.teacher.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      res.status(403);
      throw new Error('Bạn không có quyền thêm tài liệu cho khóa học này.');
    }

    const { title, type, url, content } = req.body;
    const fileUrl = req.file ? `/uploads/${req.file.filename}` : url || '';

    course.materials.push({
      title,
      type,
      url: fileUrl,
      content: content || '',
    });

    await course.save();
    res.status(201).json(course);
  } catch (error) {
    next(error);
  }
};

exports.deleteMaterial = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      res.status(404);
      throw new Error('Không tìm thấy khóa học.');
    }

    if (course.teacher.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      res.status(403);
      throw new Error('Bạn không có quyền xóa tài liệu này.');
    }

    course.materials = course.materials.filter(
      (item) => item._id.toString() !== req.params.materialId
    );
    await course.save();
    res.json(course);
  } catch (error) {
    next(error);
  }
};
