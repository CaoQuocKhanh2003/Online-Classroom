const jwt = require('jsonwebtoken');
const User = require('../models/User');

const generateToken = (id, role) =>
  jwt.sign({ id, role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

exports.register = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;
    if (!name || !email || !password) {
      res.status(400);
      throw new Error('Vui lòng nhập đầy đủ họ tên, email và mật khẩu.');
    }

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      res.status(409);
      throw new Error('Email này đã được đăng ký.');
    }

    // Cho phép đăng ký student hoặc teacher; admin chỉ được cấp từ seed/hệ thống
    const allowedRole = role === 'teacher' ? 'teacher' : 'student';
    const user = await User.create({ name, email, password, role: allowedRole });

    res.status(201).json({
      token: generateToken(user._id, user.role),
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isLocked: user.isLocked,
      },
    });
  } catch (error) {
    next(error);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      res.status(400);
      throw new Error('Vui lòng nhập email và mật khẩu.');
    }

    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user || !(await user.matchPassword(password))) {
      res.status(401);
      throw new Error('Email hoặc mật khẩu không chính xác.');
    }

    if (user.isLocked) {
      res.status(403);
      throw new Error('Tài khoản đã bị khóa. Vui lòng liên hệ quản trị viên.');
    }

    res.json({
      token: generateToken(user._id, user.role),
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isLocked: user.isLocked,
      },
    });
  } catch (error) {
    next(error);
  }
};

exports.getMe = async (req, res) => {
  res.json({
    user: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
      isLocked: req.user.isLocked,
    },
  });
};
