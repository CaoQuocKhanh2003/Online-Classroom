import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';

export default function TeacherDashboard() {
  const [courses, setCourses] = useState([]);
  const [form, setForm] = useState({
    title: '',
    code: '',
    description: '',
    category: 'Phát triển Web',
    status: 'open',
  });
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');

  const loadCourses = async () => {
    const res = await api.get('/courses/mine');
    setCourses(res.data);
  };

  useEffect(() => {
    loadCourses();
  }, []);

  const resetForm = () => {
    setForm({
      title: '',
      code: '',
      description: '',
      category: 'Phát triển Web',
      status: 'open',
    });
    setEditingId(null);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (editingId) {
        await api.put(`/courses/${editingId}`, form);
      } else {
        await api.post('/courses', form);
      }
      resetForm();
      loadCourses();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          (editingId ? 'Không thể cập nhật khóa học.' : 'Không thể tạo khóa học.')
      );
    }
  };

  const handleEdit = (course) => {
    setEditingId(course._id);
    setForm({
      title: course.title || '',
      code: course.code || '',
      description: course.description || '',
      category: course.category || 'Phát triển Web',
      status: course.status || 'open',
    });
    setError('');
  };

  const handleDelete = async (courseId) => {
    if (!window.confirm('Bạn có chắc muốn xóa khóa học này?')) return;
    await api.delete(`/courses/${courseId}`);
    if (editingId === courseId) resetForm();
    loadCourses();
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="bg-white p-6 rounded-xl border border-slate-200 h-fit">
        <h2 className="text-lg font-bold text-blue-900 mb-4">
          {editingId ? 'Chỉnh sửa khóa học' : 'Tạo khóa học mới'}
        </h2>
        {error && <p className="text-xs text-red-600 mb-3">{error}</p>}
        <form onSubmit={handleSubmit} className="space-y-3 text-sm">
          <input
            type="text"
            required
            placeholder="Tên khóa học"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="w-full border border-slate-300 rounded-lg px-3 py-2"
          />
          <input
            type="text"
            required
            placeholder="Mã lớp (VD: WEB402)"
            value={form.code}
            onChange={(e) => setForm({ ...form, code: e.target.value })}
            className="w-full border border-slate-300 rounded-lg px-3 py-2"
          />
          <input
            type="text"
            placeholder="Danh mục"
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className="w-full border border-slate-300 rounded-lg px-3 py-2"
          />
          {editingId && (
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              className="w-full border border-slate-300 rounded-lg px-3 py-2"
            >
              <option value="open">Đang mở ghi danh (open)</option>
              <option value="closed">Đã đóng ghi danh (closed)</option>
            </select>
          )}
          <textarea
            rows={3}
            required
            placeholder="Mô tả khóa học"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full border border-slate-300 rounded-lg px-3 py-2"
          />
          <div className="flex gap-2">
            <button
              type="submit"
              className="flex-1 bg-blue-900 hover:bg-blue-800 text-white font-semibold py-2 rounded-lg"
            >
              {editingId ? 'Lưu thay đổi' : 'Tạo khóa học'}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50"
              >
                Hủy
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="lg:col-span-2 space-y-4">
        <h1 className="text-2xl font-bold text-blue-900">Các khóa học đang giảng dạy</h1>
        {courses.map((c) => (
          <div
            key={c._id}
            className="bg-white p-5 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div>
              <span className="text-xs font-bold bg-blue-100 text-blue-900 px-2 py-0.5 rounded">
                {c.code}
              </span>
              <h3 className="text-lg font-bold text-slate-900 mt-1">{c.title}</h3>
              <p className="text-xs text-slate-500">
                Tài liệu: {c.materials.length} | Trạng thái: {c.status}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Link
                to={`/teacher/courses/${c._id}`}
                className="px-3 py-2 text-sm bg-teal-700 text-white rounded-lg"
              >
                Quản lý & Chấm điểm
              </Link>
              <button
                onClick={() => handleEdit(c)}
                className="px-3 py-2 text-sm border border-blue-300 text-blue-800 rounded-lg hover:bg-blue-50"
              >
                Sửa
              </button>
              <button
                onClick={() => handleDelete(c._id)}
                className="px-3 py-2 text-sm border border-red-300 text-red-700 rounded-lg hover:bg-red-50"
              >
                Xóa
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
