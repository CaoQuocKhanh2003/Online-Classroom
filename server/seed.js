require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');
const Course = require('./models/Course');
const Enrollment = require('./models/Enrollment');
const Assignment = require('./models/Assignment');
const Submission = require('./models/Submission');

const seedData = async () => {
  try {
    await connectDB();

    await Promise.all([
      User.deleteMany({}),
      Course.deleteMany({}),
      Enrollment.deleteMany({}),
      Assignment.deleteMany({}),
      Submission.deleteMany({}),
    ]);

    const [admin, teacher, student] = await User.create([
      {
        name: 'Quản trị viên Hệ thống',
        email: 'admin@classroom.edu.vn',
        password: '123456',
        role: 'admin',
      },
      {
        name: 'Giảng viên Mẫu',
        email: 'teacher@classroom.edu.vn',
        password: '123456',
        role: 'teacher',
      },
      {
        name: 'Sinh viên Mẫu',
        email: 'student@classroom.edu.vn',
        password: '123456',
        role: 'student',
      },
    ]);

    const courses = await Course.create([
      {
        title: 'Lập trình Web Full-Stack với MERN',
        code: 'WEB401',
        description:
          'Xây dựng ứng dụng web hiện đại với MongoDB, Express.js, React.js và Node.js theo chuẩn RESTful API.',
        category: 'Phát triển Web',
        teacher: teacher._id,
        status: 'open',
        materials: [
          {
            title: 'Bài 1: Tổng quan kiến trúc MERN Stack',
            type: 'reading',
            content:
              'MERN gồm MongoDB (NoSQL), Express.js (Web Framework), React.js (UI Library) và Node.js (Runtime).',
          },
          {
            title: 'Video hướng dẫn RESTful API với Express & Mongoose',
            type: 'video',
            url: 'https://www.youtube.com/watch?v=fgTGADljAeg',
          },
        ],
      },
      {
        title: 'Cơ sở dữ liệu NoSQL với MongoDB',
        code: 'DBS302',
        description:
          'Thiết kế Schema linh hoạt, lập chỉ mục (Indexing) và tối ưu truy vấn Aggregation Pipeline trong MongoDB.',
        category: 'Cơ sở dữ liệu',
        teacher: teacher._id,
        status: 'open',
        materials: [
          {
            title: 'Tài liệu mô hình hóa dữ liệu với Mongoose',
            type: 'reading',
            content: 'Phân biệt Embedding và Referencing trong thiết kế Schema MongoDB.',
          },
        ],
      },
    ]);

    await Enrollment.create({
      student: student._id,
      course: courses[0]._id,
      progress: 50,
      completedMaterials: [courses[0].materials[0]._id],
    });

    await Assignment.create({
      course: courses[0]._id,
      title: 'Bài tập 1: Thiết kế RESTful API Quản lý Khóa học',
      description:
        'Xây dựng các endpoint CRUD cho Course kèm middleware xác thực JWT và kiểm tra vai trò Teacher.',
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      maxScore: 10,
      createdBy: teacher._id,
    });

    console.log('Seed dữ liệu mẫu thành công!');
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Lỗi khi seed dữ liệu:', error);
    process.exit(1);
  }
};

seedData();
