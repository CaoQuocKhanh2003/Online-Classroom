import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function CoursesPage() {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [search, setSearch] = useState('');
  const [message, setMessage] = useState('');

  const fetchCourses = async (query = '') => {
    const res = await api.get('/courses', { params: query ? { search: query } : {} });
    setCourses(res.data);
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  const handleEnroll = async (courseId) => {
    setMessage('');
    try {
      await api.post(`/enrollments/courses/${courseId}/enroll`);
      setMessage('Ghi danh khóa học thành công! Chuyển đến mục "Lớp của tôi" để học ngay.');
    } catch (err) {
      setMessage(err.response?.data?.message || 'Không thể ghi danh khóa học.');
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-blue-900">Danh sách khóa học đang mở</h1>
          <p className="text-sm text-slate-600">Khám phá và ghi danh vào các lớp học trực tuyến.</p>
        </div>
        <div className="flex gap-2">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm theo tên hoặc mã lớp..."
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-64"
          />
          <button
            onClick={() => fetchCourses(search)}
            className="bg-blue-900 text-white px-4 py-2 rounded-lg text-sm font-medium"
          >
            Tìm kiếm
          </button>
        </div>
      </div>

      {message && (
        <div className="mb-5 p-3 rounded-lg bg-blue-50 border border-blue-200 text-blue-900 text-sm">
          {message}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {courses.map((course) => (
          <div
            key={course._id}
            className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold px-2.5 py-1 rounded bg-blue-100 text-blue-900">
                  {course.code}
                </span>
                <span className="text-xs text-slate-500">{course.category}</span>
              </div>
              <h2 className="text-lg font-bold text-slate-900 mb-2">{course.title}</h2>
              <p className="text-sm text-slate-600 line-clamp-3 mb-4">{course.description}</p>
              <p className="text-xs text-slate-500 mb-4">
                Giảng viên: <strong>{course.teacher?.name || 'Chưa cập nhật'}</strong>
              </p>
            </div>
            <div className="flex items-center gap-2 pt-3 border-t border-slate-100">
              {user?.role === 'student' && (
                <button
                  onClick={() => handleEnroll(course._id)}
                  className="flex-1 bg-teal-700 hover:bg-teal-600 text-white text-sm font-medium py-2 rounded-lg"
                >
                  Ghi danh
                </button>
              )}
              {user && (
                <Link
                  to={`/courses/${course._id}`}
                  className="flex-1 text-center border border-slate-300 hover:bg-slate-50 text-slate-800 text-sm font-medium py-2 rounded-lg"
                >
                  Chi tiết
                </Link>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
