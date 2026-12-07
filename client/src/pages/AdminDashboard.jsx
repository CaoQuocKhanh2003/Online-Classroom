import React, { useEffect, useState } from 'react';
import api from '../api/axios';

export default function AdminDashboard() {
  const [stats, setStats] = useState({ totalUsers: 0, totalCourses: 0, totalEnrollments: 0, lockedUsers: 0 });
  const [users, setUsers] = useState([]);
  const [courses, setCourses] = useState([]);

  const loadData = async () => {
    const [statsRes, usersRes, coursesRes] = await Promise.all([
      api.get('/admin/stats'),
      api.get('/admin/users'),
      api.get('/admin/courses'),
    ]);
    setStats(statsRes.data);
    setUsers(usersRes.data);
    setCourses(coursesRes.data);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleToggleLock = async (userId) => {
    await api.patch(`/admin/users/${userId}/lock`);
    loadData();
  };

  const handleDeleteCourse = async (courseId) => {
    if (!window.confirm('Xác nhận xóa khóa học này khỏi toàn hệ thống?')) return;
    await api.delete(`/courses/${courseId}`);
    loadData();
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">
      <h1 className="text-2xl font-bold text-blue-900">Bảng điều khiển Quản trị viên (Admin)</h1>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200">
          <p className="text-xs text-slate-500">Tổng người dùng</p>
          <p className="text-2xl font-bold text-blue-900">{stats.totalUsers}</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200">
          <p className="text-xs text-slate-500">Tổng khóa học</p>
          <p className="text-2xl font-bold text-teal-700">{stats.totalCourses}</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200">
          <p className="text-xs text-slate-500">Lượt ghi danh</p>
          <p className="text-2xl font-bold text-slate-900">{stats.totalEnrollments}</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200">
          <p className="text-xs text-slate-500">Tài khoản bị khóa</p>
          <p className="text-2xl font-bold text-red-700">{stats.lockedUsers}</p>
        </div>
      </div>

      <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-200 font-bold text-blue-900">
          Quản lý người dùng (Khóa / Mở khóa)
        </div>
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-100 text-slate-700">
            <tr>
              <th className="p-3">Họ và tên</th>
              <th className="p-3">Email</th>
              <th className="p-3">Vai trò</th>
              <th className="p-3">Trạng thái</th>
              <th className="p-3 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {users.map((u) => (
              <tr key={u._id}>
                <td className="p-3 font-medium">{u.name}</td>
                <td className="p-3">{u.email}</td>
                <td className="p-3 uppercase text-xs font-semibold">{u.role}</td>
                <td className="p-3">
                  <span
                    className={`px-2 py-0.5 rounded text-xs font-medium ${
                      u.isLocked ? 'bg-red-100 text-red-800' : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    {u.isLocked ? 'Đã khóa' : 'Hoạt động'}
                  </span>
                </td>
                <td className="p-3 text-right">
                  {u.role !== 'admin' && (
                    <button
                      onClick={() => handleToggleLock(u._id)}
                      className="px-3 py-1 rounded text-xs font-medium border border-slate-300 hover:bg-slate-100"
                    >
                      {u.isLocked ? 'Mở khóa' : 'Khóa tài khoản'}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-200 font-bold text-blue-900">
          Quản lý danh mục khóa học toàn hệ thống
        </div>
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-100 text-slate-700">
            <tr>
              <th className="p-3">Mã lớp</th>
              <th className="p-3">Tên khóa học</th>
              <th className="p-3">Danh mục</th>
              <th className="p-3">Giảng viên</th>
              <th className="p-3 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {courses.map((c) => (
              <tr key={c._id}>
                <td className="p-3 font-semibold">{c.code}</td>
                <td className="p-3">{c.title}</td>
                <td className="p-3">{c.category}</td>
                <td className="p-3">{c.teacher?.name}</td>
                <td className="p-3 text-right">
                  <button
                    onClick={() => handleDeleteCourse(c._id)}
                    className="px-3 py-1 rounded text-xs text-red-700 border border-red-300 hover:bg-red-50"
                  >
                    Xóa
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
