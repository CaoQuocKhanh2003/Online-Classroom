import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="bg-blue-900 text-white shadow">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link to="/" className="font-bold text-lg tracking-tight">
          Online Classroom
        </Link>
        <nav className="flex items-center gap-4 text-sm">
          <Link to="/" className="hover:text-blue-200">
            Khóa học
          </Link>
          {user?.role === 'student' && (
            <Link to="/student" className="hover:text-blue-200">
              Lớp của tôi
            </Link>
          )}
          {user?.role === 'teacher' && (
            <Link to="/teacher" className="hover:text-blue-200">
              Quản lý giảng dạy
            </Link>
          )}
          {user?.role === 'admin' && (
            <Link to="/admin" className="hover:text-blue-200">
              Quản trị hệ thống
            </Link>
          )}
          {user ? (
            <div className="flex items-center gap-3 pl-3 border-l border-blue-700">
              <span className="text-blue-100">
                {user.name} <strong className="uppercase text-xs">({user.role})</strong>
              </span>
              <button
                onClick={handleLogout}
                className="bg-white/15 hover:bg-white/25 px-3 py-1 rounded"
              >
                Đăng xuất
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link to="/login" className="px-3 py-1 rounded hover:bg-blue-800">
                Đăng nhập
              </Link>
              <Link
                to="/register"
                className="px-3 py-1 rounded bg-teal-600 hover:bg-teal-500 font-medium"
              >
                Đăng ký
              </Link>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
