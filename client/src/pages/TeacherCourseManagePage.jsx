import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api, { FILE_BASE_URL } from '../api/axios';

export default function TeacherCourseManagePage() {
  const { id } = useParams();
  const [course, setCourse] = useState(null);
  const [assignments, setAssignments] = useState([]);
  const [students, setStudents] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [activeAssignmentId, setActiveAssignmentId] = useState('');

  const [matForm, setMatForm] = useState({ title: '', type: 'pdf', url: '', content: '' });
  const [matFile, setMatFile] = useState(null);
  const [asgForm, setAsgForm] = useState({ title: '', description: '', dueDate: '', maxScore: 10 });
  const [gradeInputs, setGradeInputs] = useState({});

  const loadAll = async () => {
    const [courseRes, studentsRes] = await Promise.all([
      api.get(`/courses/${id}`),
      api.get(`/enrollments/courses/${id}/students`),
    ]);
    setCourse(courseRes.data.course);
    setAssignments(courseRes.data.assignments);
    setStudents(studentsRes.data);
  };

  useEffect(() => {
    loadAll();
  }, [id]);

  const handleAddMaterial = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    fd.append('title', matForm.title);
    fd.append('type', matForm.type);
    fd.append('url', matForm.url);
    fd.append('content', matForm.content);
    if (matFile) fd.append('file', matFile);
    await api.post(`/courses/${id}/materials`, fd);
    setMatForm({ title: '', type: 'pdf', url: '', content: '' });
    setMatFile(null);
    loadAll();
  };

  const handleCreateAssignment = async (e) => {
    e.preventDefault();
    await api.post(`/assignments/courses/${id}`, asgForm);
    setAsgForm({ title: '', description: '', dueDate: '', maxScore: 10 });
    loadAll();
  };

  const loadSubmissions = async (assignmentId) => {
    setActiveAssignmentId(assignmentId);
    const res = await api.get(`/assignments/${assignmentId}/submissions`);
    setSubmissions(res.data);
  };

  const handleGrade = async (submissionId) => {
    const payload = gradeInputs[submissionId];
    if (!payload || payload.score === '') return;
    await api.put(`/assignments/submissions/${submissionId}/grade`, payload);
    loadSubmissions(activeAssignmentId);
  };

  if (!course) return <div className="p-8 text-center">Đang tải dữ liệu lớp học...</div>;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-blue-900">
          Quản lý lớp: {course.code} - {course.title}
        </h1>
        <p className="text-sm text-slate-600">Đăng tải tài liệu, tạo bài tập và chấm điểm sinh viên.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form onSubmit={handleAddMaterial} className="bg-white p-5 rounded-xl border border-slate-200 space-y-3 text-sm">
          <h2 className="font-bold text-base text-blue-900">Đăng tải tài liệu</h2>
          <input
            type="text"
            required
            placeholder="Tiêu đề tài liệu"
            value={matForm.title}
            onChange={(e) => setMatForm({ ...matForm, title: e.target.value })}
            className="w-full border border-slate-300 rounded px-3 py-2"
          />
          <select
            value={matForm.type}
            onChange={(e) => setMatForm({ ...matForm, type: e.target.value })}
            className="w-full border border-slate-300 rounded px-3 py-2"
          >
            <option value="pdf">Tài liệu PDF (Upload file)</option>
            <option value="video">Link Video (YouTube/Drive)</option>
            <option value="reading">Bài đọc văn bản</option>
          </select>
          {matForm.type === 'pdf' && (
            <input type="file" accept=".pdf,.doc,.docx,.ppt,.pptx" onChange={(e) => setMatFile(e.target.files?.[0] || null)} />
          )}
          {matForm.type === 'video' && (
            <input
              type="url"
              placeholder="https://youtube.com/..."
              value={matForm.url}
              onChange={(e) => setMatForm({ ...matForm, url: e.target.value })}
              className="w-full border border-slate-300 rounded px-3 py-2"
            />
          )}
          {matForm.type === 'reading' && (
            <textarea
              rows={3}
              placeholder="Nội dung bài đọc..."
              value={matForm.content}
              onChange={(e) => setMatForm({ ...matForm, content: e.target.value })}
              className="w-full border border-slate-300 rounded px-3 py-2"
            />
          )}
          <button type="submit" className="bg-blue-900 text-white px-4 py-2 rounded font-medium">
            Thêm tài liệu
          </button>
        </form>

        <form onSubmit={handleCreateAssignment} className="bg-white p-5 rounded-xl border border-slate-200 space-y-3 text-sm">
          <h2 className="font-bold text-base text-blue-900">Tạo bài tập mới</h2>
          <input
            type="text"
            required
            placeholder="Tiêu đề bài tập"
            value={asgForm.title}
            onChange={(e) => setAsgForm({ ...asgForm, title: e.target.value })}
            className="w-full border border-slate-300 rounded px-3 py-2"
          />
          <textarea
            rows={2}
            required
            placeholder="Yêu cầu chi tiết"
            value={asgForm.description}
            onChange={(e) => setAsgForm({ ...asgForm, description: e.target.value })}
            className="w-full border border-slate-300 rounded px-3 py-2"
          />
          <div className="grid grid-cols-2 gap-3">
            <input
              type="date"
              required
              value={asgForm.dueDate}
              onChange={(e) => setAsgForm({ ...asgForm, dueDate: e.target.value })}
              className="border border-slate-300 rounded px-3 py-2"
            />
            <input
              type="number"
              min={1}
              value={asgForm.maxScore}
              onChange={(e) => setAsgForm({ ...asgForm, maxScore: Number(e.target.value) })}
              className="border border-slate-300 rounded px-3 py-2"
              placeholder="Điểm tối đa"
            />
          </div>
          <button type="submit" className="bg-teal-700 text-white px-4 py-2 rounded font-medium">
            Tạo bài tập
          </button>
        </form>
      </div>

      <section className="bg-white p-5 rounded-xl border border-slate-200">
        <h2 className="font-bold text-lg text-blue-900 mb-3">
          Danh sách sinh viên đã ghi danh ({students.length})
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
          {students.map((st) => (
            <div key={st._id} className="p-3 border border-slate-200 rounded flex justify-between">
              <div>
                <p className="font-semibold">{st.student?.name}</p>
                <p className="text-xs text-slate-500">{st.student?.email}</p>
              </div>
              <span className="text-xs font-semibold text-teal-700">Tiến trình: {st.progress}%</span>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-white p-5 rounded-xl border border-slate-200 space-y-4">
        <h2 className="font-bold text-lg text-blue-900">Chấm điểm bài tập</h2>
        <div className="flex flex-wrap gap-2">
          {assignments.map((a) => (
            <button
              key={a._id}
              onClick={() => loadSubmissions(a._id)}
              className={`px-3 py-1.5 text-sm rounded border ${
                activeAssignmentId === a._id
                  ? 'bg-blue-900 text-white border-blue-900'
                  : 'border-slate-300 hover:bg-slate-50'
              }`}
            >
              {a.title}
            </button>
          ))}
        </div>

        {activeAssignmentId && (
          <div className="space-y-3">
            {submissions.map((sub) => (
              <div key={sub._id} className="p-4 border border-slate-200 rounded-lg space-y-2 text-sm">
                <div className="flex justify-between">
                  <strong>{sub.student?.name}</strong>
                  <span className="text-xs text-slate-500">
                    Điểm hiện tại: {sub.score !== null ? sub.score : 'Chưa chấm'}
                  </span>
                </div>
                {sub.contentText && <p className="text-slate-700">{sub.contentText}</p>}
                {sub.fileUrl && (
                  <a
                    href={`${FILE_BASE_URL}${sub.fileUrl}`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-blue-700 underline text-xs"
                  >
                    Tải bài làm: {sub.fileName || 'Tệp đính kèm'}
                  </a>
                )}
                <div className="flex flex-wrap gap-2 pt-2">
                  <input
                    type="number"
                    step="0.5"
                    placeholder="Điểm"
                    className="border border-slate-300 rounded px-2 py-1 w-24"
                    onChange={(e) =>
                      setGradeInputs({
                        ...gradeInputs,
                        [sub._id]: { ...(gradeInputs[sub._id] || {}), score: e.target.value },
                      })
                    }
                  />
                  <input
                    type="text"
                    placeholder="Nhận xét của giảng viên"
                    className="border border-slate-300 rounded px-3 py-1 flex-1"
                    onChange={(e) =>
                      setGradeInputs({
                        ...gradeInputs,
                        [sub._id]: { ...(gradeInputs[sub._id] || {}), feedback: e.target.value },
                      })
                    }
                  />
                  <button
                    onClick={() => handleGrade(sub._id)}
                    className="bg-teal-700 text-white px-3 py-1 rounded"
                  >
                    Lưu điểm
                  </button>
                </div>
              </div>
            ))}
            {submissions.length === 0 && (
              <p className="text-sm text-slate-500">Chưa có sinh viên nộp bài cho bài tập này.</p>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
