const Assignment = require('../models/Assignment');
const Submission = require('../models/Submission');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');

exports.createAssignment = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.courseId);
    if (!course) {
      res.status(404);
      throw new Error('Không tìm thấy khóa học.');
    }

    if (course.teacher.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      res.status(403);
      throw new Error('Bạn không có quyền tạo bài tập cho khóa học này.');
    }

    const { title, description, dueDate, maxScore } = req.body;
    const assignment = await Assignment.create({
      course: course._id,
      title,
      description,
      dueDate,
      maxScore: maxScore || 10,
      createdBy: req.user._id,
    });

    res.status(201).json(assignment);
  } catch (error) {
    next(error);
  }
};

exports.getCourseAssignments = async (req, res, next) => {
  try {
    const assignments = await Assignment.find({ course: req.params.courseId }).sort({
      dueDate: 1,
    });
    res.json(assignments);
  } catch (error) {
    next(error);
  }
};

exports.submitAssignment = async (req, res, next) => {
  try {
    const assignment = await Assignment.findById(req.params.assignmentId);
    if (!assignment) {
      res.status(404);
      throw new Error('Không tìm thấy bài tập.');
    }

    const enrolled = await Enrollment.findOne({
      student: req.user._id,
      course: assignment.course,
    });
    if (!enrolled) {
      res.status(403);
      throw new Error('Bạn cần ghi danh vào khóa học trước khi nộp bài.');
    }

    const contentText = req.body.contentText || '';
    const fileUrl = req.file ? `/uploads/${req.file.filename}` : '';
    const fileName = req.file ? req.file.originalname : '';

    if (!contentText.trim() && !fileUrl) {
      res.status(400);
      throw new Error('Vui lòng nhập nội dung bài làm hoặc đính kèm tệp.');
    }

    const submission = await Submission.findOneAndUpdate(
      { assignment: assignment._id, student: req.user._id },
      {
        contentText,
        ...(fileUrl ? { fileUrl, fileName } : {}),
        status: 'submitted',
        submittedAt: new Date(),
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    res.status(201).json(submission);
  } catch (error) {
    next(error);
  }
};

exports.getMySubmissions = async (req, res, next) => {
  try {
    const submissions = await Submission.find({ student: req.user._id })
      .populate({
        path: 'assignment',
        populate: { path: 'course', select: 'title code' },
      })
      .sort({ submittedAt: -1 });
    res.json(submissions);
  } catch (error) {
    next(error);
  }
};

exports.getAssignmentSubmissions = async (req, res, next) => {
  try {
    const assignment = await Assignment.findById(req.params.assignmentId).populate('course');
    if (!assignment) {
      res.status(404);
      throw new Error('Không tìm thấy bài tập.');
    }

    if (
      assignment.course.teacher.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      res.status(403);
      throw new Error('Bạn không có quyền xem bài nộp của bài tập này.');
    }

    const submissions = await Submission.find({ assignment: assignment._id })
      .populate('student', 'name email')
      .sort({ submittedAt: -1 });

    res.json(submissions);
  } catch (error) {
    next(error);
  }
};

exports.gradeSubmission = async (req, res, next) => {
  try {
    const submission = await Submission.findById(req.params.submissionId).populate({
      path: 'assignment',
      populate: { path: 'course' },
    });

    if (!submission) {
      res.status(404);
      throw new Error('Không tìm thấy bài nộp.');
    }

    if (
      submission.assignment.course.teacher.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      res.status(403);
      throw new Error('Bạn không có quyền chấm điểm bài nộp này.');
    }

    const { score, feedback } = req.body;
    if (score === undefined || Number.isNaN(Number(score))) {
      res.status(400);
      throw new Error('Điểm số không hợp lệ.');
    }

    submission.score = Number(score);
    submission.feedback = feedback || '';
    submission.status = 'graded';
    submission.gradedAt = new Date();
    await submission.save();

    res.json(submission);
  } catch (error) {
    next(error);
  }
};
