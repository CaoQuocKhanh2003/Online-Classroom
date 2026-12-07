import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api, { FILE_BASE_URL } from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function CourseDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [course, setCourse] = useState(null);
  const [assignments, setAssignments] = useState([]);
  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const [contentText, setContentText] = useState('');
  const [file, setFile] = useState(null);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    api.get(`/courses/${id}`).then((res) => {
      setCourse(res.data.course);
      setAssignments(res.data.assignments);
    });
  }, [id]);

  const markComplete = async (materialId) => {
    try {
      await api.patch(`/enrollments/courses/${id}/materials/${materialId}/complete`);
      setNotice('Đã cập nhật tiến trình hoàn thành tài liệu.');
    } catch (err) {
      setNotice(err.response?.data?.message || 'Cần ghi danh trước khi cập nhật tiến trình.');
    }
  };

  const handleSubmitAssignment = async (e) => {
    e.preventDefault();
    if (!selectedAssignment) return;
    const formData = new FormData();
    formData.append('contentText', contentText);
    if (file) formData.append('file', file);

    try {
      await api.post(`/assignments/${selectedAssignment._id}/submit`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setNotice(`Đã nộp bài "${selectedAssignment.title}" thành công!`);
      setSelectedAssignment(null);
      setContentText('');
      setFile(null);
    } catch (err) {
      setNotice(err.response?.data?.message || 'Lỗi khi nộp bài.');
    }
  };

  if (!course) return <div className="p-8 text-center">Đang tải thông tin khóa học...</div>;

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
        <span className="text-xs font-semibold bg-blue-100 text-blue-900 px-2.5 py-1 rounded">
          {course.code}
        </span>
        <h1 className="text-2xl font-bold text-blue-900 mt-2">{course.title}</h1>
        <p className="text-slate-600 mt-2 text-sm">{course.description}</p>
        <p className="text-xs text-slate-500 mt-3">Giảng viên: {course.teacher?.name}</p>
      </div>

      {notice && (
        <div className="p-3 rounded-lg bg-teal-50 border border-teal-200 text-teal-900 text-sm">
          {notice}
        </div>
      )}

      <section className="bg-white p-6 rounded-xl border border-slate-200">
        <h2 className="text-lg font-bold text-slate-900 mb-4">Tài liệu học tập</h2>
        <div className="space-y-3">
          {course.materials.map((mat) => (
            <div
              key={mat._id}
              className="p-4 border border-slate-200 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div>
                <span className="text-xs uppercase font-bold text-teal-700">{mat.type}</span>
                <h3 className="font-semibold text-slate-900">{mat.title}</h3>
                {mat.content && <p className="text-sm text-slate-600 mt-1">{mat.content}</p>}
              </div>
              <div className="flex items-center gap-2">
                {mat.url && (
                  <a
                    href={mat.url.startsWith('http') ? mat.url : `${FILE_BASE_URL}${mat.url}`}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3 py-1.5 text-xs bg-blue-900 text-white rounded"
                  >
                    Mở / Tải tài liệu
                  </a>
                )}
                {user?.role === 'student' && (
                  <button
                    onClick={() => markComplete(mat._id)}
                    className="px-3 py-1.5 text-xs border border-teal-600 text-teal-700 rounded hover:bg-teal-50"
                  >
                    Đánh dấu đã học
                  </button>
                )}
              </div>
            </div>
          ))}
          {course.materials.length === 0 && (
            <p className="text-sm text-slate-500">Chưa có tài liệu nào được đăng tải.</p>
          )}
        </div>
      </section>

      <section className="bg-white p-6 rounded-xl border border-slate-200">
        <h2 className="text-lg font-bold text-slate-900 mb-4">Bài tập (Assignments)</h2>
        <div className="space-y-3">
          {assignments.map((asg) => (
            <div
              key={asg._id}
              className="p-4 border border-slate-200 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div>
                <h3 className="font-semibold text-slate-900">{asg.title}</h3>
                <p className="text-sm text-slate-600">{asg.description}</p>
                <p className="text-xs text-slate-500 mt-1">
                  Hạn nộp: {new Date(asg.dueDate).toLocaleDateString('vi-VN')} | Điểm tối đa:{' '}
                  {asg.maxScore}
                </p>
              </div>
              {user?.role === 'student' && (
                <button
                  onClick={() => setSelectedAssignment(asg)}
                  className="px-4 py-2 text-sm bg-teal-700 text-white rounded-lg"
                >
                  Nộp bài
                </button>
              )}
            </div>
          ))}
        </div>

        {selectedAssignment && (
          <form
            onSubmit={handleSubmitAssignment}
            className="mt-6 p-5 bg-slate-50 border border-slate-300 rounded-xl space-y-3"
          >
            <h3 className="font-bold text-blue-900">Nộp bài: {selectedAssignment.title}</h3>
            <textarea
              rows={4}
              value={contentText}
              onChange={(e) => setContentText(e.target.value)}
              placeholder="Nhập câu trả lời hoặc ghi chú bài làm..."
              className="w-full border border-slate-300 rounded-lg p-3 text-sm"
            />
            <input
              type="file"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="block text-sm"
            />
            <div className="flex gap-2">
              <button type="submit" className="bg-blue-900 text-white px-4 py-2 rounded-lg text-sm">
                Gửi bài nộp
              </button>
              <button
                type="button"
                onClick={() => setSelectedAssignment(null)}
                className="border border-slate-300 px-4 py-2 rounded-lg text-sm"
              >
                Hủy
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}
