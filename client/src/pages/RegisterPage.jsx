import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'student' });
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const user = await register(form);
      navigate(user.role === 'teacher' ? '/teacher' : '/student');
    } catch (err) {
      setError(err.response?.data?.message || 'Đăng ký thất bại.');
    }
  };

  return (
    <div className="max-w-md mx-auto mt-10 bg-white p-8 rounded-xl shadow border border-slate-200">
      <h1 className="text-2xl font-bold text-blue-900 mb-2">Tạo tài khoản mới</h1>
      <p className="text-sm text-slate-500 mb-6">Chọn vai trò Sinh viên hoặc Giảng viên để bắt đầu.</p>
      {error && (
        <div className="mb-4 p-3 text-sm bg-red-50 text-red-700 border border-red-200 rounded">
          {error}
        </div>
      )}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">Họ và tên</label>
          <input
            type="text"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full border border-slate-300 rounded-lg px-3 py-2"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Email</label>
          <input
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="w-full border border-slate-300 rounded-lg px-3 py-2"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Mật khẩu</label>
          <input
            type="password"
            minLength={6}
            required
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            className="w-full border border-slate-300 rounded-lg px-3 py-2"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Vai trò</label>
          <select
            value={form.role}
            onChange={(e) => setForm({ ...form, role: e.target.value })}
            className="w-full border border-slate-300 rounded-lg px-3 py-2"
          >
            <option value="student">Sinh viên (Student)</option>
            <option value="teacher">Giảng viên (Teacher)</option>
          </select>
        </div>
        <button
          type="submit"
          className="w-full bg-teal-700 hover:bg-teal-600 text-white font-semibold py-2.5 rounded-lg"
        >
          Đăng ký
        </button>
      </form>
      <p className="text-sm text-slate-600 mt-5 text-center">
        Đã có tài khoản?{' '}
        <Link to="/login" className="text-blue-700 font-medium hover:underline">
          Đăng nhập
        </Link>
      </p>
    </div>
  );
}
