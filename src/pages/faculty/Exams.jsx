import { useEffect, useState } from 'react';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import Modal from '../../components/shared/Modal';
import Table from '../../components/shared/Table';

export default function FacultyExams() {
  const [exams, setExams] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [marksModal, setMarksModal] = useState({ open: false, exam: null });
  const [students, setStudents] = useState([]);
  const [marksData, setMarksData] = useState([]);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [e, f, s] = await Promise.all([api.get('/exams'), api.get('/faculty/me'), api.get('/students')]);
        setExams(e.data);
        setCourses(f.data?.courses || []);
        setStudents(s.data);
      } catch { toast.error('Failed'); }
      setLoading(false);
    };
    load();
  }, []);

  const openMarksEntry = async (exam) => {
    const examStudents = students.slice(0, 20);
    setMarksData(examStudents.map(s => ({ studentId: s._id, name: s.user?.name, roll: s.rollNumber, marks: '', remarks: '' })));
    setMarksModal({ open: true, exam });
  };

  const submitMarks = async () => {
    try {
      await api.post('/exams/results', {
        examId: marksModal.exam._id,
        results: marksData.filter(d => d.marks !== '').map(d => ({ studentId: d.studentId, marks: Number(d.marks), remarks: d.remarks })),
      });
      toast.success('Marks submitted');
      setMarksModal({ open: false, exam: null });
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const columns = [
    { key: 'name', label: 'Exam Name' },
    { key: 'course', label: 'Course', render: (e) => e.course?.name || '-' },
    { key: 'examType', label: 'Type', render: (e) => <span className="badge-blue capitalize">{e.examType}</span> },
    { key: 'date', label: 'Date', render: (e) => new Date(e.date).toLocaleDateString() },
    { key: 'totalMarks', label: 'Total Marks' },
    { key: 'actions', label: 'Actions', render: (e) => (
      <button onClick={() => openMarksEntry(e)} className="text-sm text-primary-600 hover:underline font-medium">Enter Marks</button>
    )},
  ];

  return (
    <div className="space-y-6">
      <div className="card p-0 overflow-hidden">
        <div className="p-4 border-b border-gray-100 dark:border-gray-700">
          <h3 className="font-semibold">All Exams</h3>
        </div>
        <Table columns={columns} data={exams} loading={loading} />
      </div>

      <Modal open={marksModal.open} onClose={() => setMarksModal({open:false,exam:null})} title={`Enter Marks: ${marksModal.exam?.name}`} size="lg">
        <div className="space-y-4">
          <p className="text-sm text-gray-500">Total Marks: {marksModal.exam?.totalMarks} | Course: {marksModal.exam?.course?.name}</p>
          <div className="max-h-96 overflow-y-auto">
            <table className="w-full text-sm">
              <thead className="sticky top-0 bg-white dark:bg-gray-800">
                <tr className="border-b border-gray-200">
                  <th className="text-left py-2 px-3 text-gray-500 font-medium">Student</th>
                  <th className="text-left py-2 px-3 text-gray-500 font-medium">Roll</th>
                  <th className="text-left py-2 px-3 text-gray-500 font-medium">Marks</th>
                  <th className="text-left py-2 px-3 text-gray-500 font-medium">Remarks</th>
                </tr>
              </thead>
              <tbody>
                {marksData.map((s, i) => (
                  <tr key={i} className="border-b border-gray-100">
                    <td className="py-2 px-3 font-medium">{s.name}</td>
                    <td className="py-2 px-3 text-gray-400">{s.roll}</td>
                    <td className="py-2 px-3">
                      <input type="number" className="input w-20 py-1" max={marksModal.exam?.totalMarks} min={0} value={s.marks}
                        onChange={e => setMarksData(prev => prev.map((d,j) => j===i ? {...d,marks:e.target.value} : d))} />
                    </td>
                    <td className="py-2 px-3">
                      <input className="input py-1" placeholder="Optional" value={s.remarks}
                        onChange={e => setMarksData(prev => prev.map((d,j) => j===i ? {...d,remarks:e.target.value} : d))} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex gap-3 justify-end">
            <button onClick={() => setMarksModal({open:false,exam:null})} className="btn-secondary">Cancel</button>
            <button onClick={submitMarks} className="btn-primary">Submit Marks</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
