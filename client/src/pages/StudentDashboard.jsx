import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';

export default function StudentDashboard() {
  const [enrollments, setEnrollments] = useState([]);
  const [submissions, setSubmissions] = useState([]);

  useEffect(() => {
    Promise.all([api.get('/enrollments/my'), api.get('/assignments/submissions/my')]).then(
      ([enrollRes, subRes]) => {
        setEnrollments(enrollRes.data);
        setSubmissions(subRes.data);
      }
    );
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">
      <section>
        <h1 className="text-2xl font-bold text-blue-900 mb-4">Khóa học đã ghi danh</h1>
        {enrollments.length === 0 ? (
          <p className="text-slate-600 text-sm">
            Bạn chưa ghi danh khóa học nào.{' '}
            <Link to="/" className="text-blue-700 underline">
              Xem danh sách khóa học
            </Link>
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {enrollments.map((en) => (
              <div key={en._id} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                <div className="flex justify-between items-start mb-2">
                  <h2 className="font-bold text-lg text-slate-900">{en.course?.title}</h2>
                  <span className="text-xs font-semibold bg-blue-100 text-blue-900 px-2 py-1 rounded">
                    {en.course?.code}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mb-3">
                  Giảng viên: {en.course?.teacher?.name}
                </p>
                <div className="mb-4">
                  <div className="flex justify-between text-xs mb-1">
                    <span>Tiến trình học tập</span>
                    <span className="font-semibold">{en.progress}%</span>
                  </div>
                  <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                    <div
                      className="bg-teal-600 h-full"
                      style={{ width: `${en.progress}%` }}
                    />
                  </div>
                </div>
                <Link
                  to={`/courses/${en.course?._id}`}
                  className="inline-block bg-blue-900 text-white text-sm px-4 py-2 rounded-lg"
                >
                  Vào lớp học
                </Link>
              </div>
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="text-xl font-bold text-blue-900 mb-4">Kết quả bài tập đã nộp</h2>
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-100 text-slate-700">
              <tr>
                <th className="p-3">Khóa học</th>
                <th className="p-3">Bài tập</th>
                <th className="p-3">Trạng thái</th>
                <th className="p-3">Điểm số</th>
                <th className="p-3">Nhận xét</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {submissions.map((sub) => (
                <tr key={sub._id}>
                  <td className="p-3 font-medium">{sub.assignment?.course?.code}</td>
                  <td className="p-3">{sub.assignment?.title}</td>
                  <td className="p-3">
                    <span
                      className={`px-2 py-0.5 rounded text-xs font-medium ${
                        sub.status === 'graded'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {sub.status === 'graded' ? 'Đã chấm' : 'Chờ chấm'}
                    </span>
                  </td>
                  <td className="p-3 font-bold">
                    {sub.score !== null ? `${sub.score} / ${sub.assignment?.maxScore}` : '--'}
                  </td>
                  <td className="p-3 text-slate-600">{sub.feedback || 'Chưa có nhận xét'}</td>
                </tr>
              ))}
              {submissions.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-4 text-center text-slate-500">
                    Chưa có bài nộp nào.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
