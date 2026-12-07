const mongoose = require('mongoose');

const materialSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Tên tài liệu là bắt buộc'],
      trim: true,
    },
    type: {
      type: String,
      enum: ['pdf', 'video', 'reading'],
      required: true,
    },
    url: {
      type: String,
      default: '',
    },
    content: {
      type: String,
      default: '',
    },
    uploadedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: true }
);

const courseSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Tên khóa học là bắt buộc'],
      trim: true,
    },
    code: {
      type: String,
      required: [true, 'Mã lớp học là bắt buộc'],
      unique: true,
      uppercase: true,
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Mô tả khóa học là bắt buộc'],
    },
    category: {
      type: String,
      default: 'Công nghệ thông tin',
      trim: true,
    },
    teacher: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    status: {
      type: String,
      enum: ['open', 'closed'],
      default: 'open',
    },
    materials: [materialSchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Course', courseSchema);
