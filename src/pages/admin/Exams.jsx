import { useEffect, useState } from 'react';
import { Plus, Edit, Trash2 } from 'lucide-react';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import Table from '../../components/shared/Table';
import Modal from '../../components/shared/Modal';

export default function AdminExams() {
  const [exams, setExams] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState({ open: false, data: null });
  const [form, setForm] = useState({ name:'', course:'', date:'', totalMarks:100, duration:180, examType:'midterm' });

  const load = async () => {
    setLoading(true);
    try {
      const [e, c] = await Promise.all([api.get('/exams'), api.get('/courses')]);
      setExams(e.data); setCourses(c.data);
    } catch { toast.error('Failed'); }
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      modal.data ? await api.put(`/exams/${modal.data._id}`, form) : await api.post('/exams', form);
      toast.success(modal.data ? 'Updated' : 'Exam created');
      setModal({ open: false, data: null }); load();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const columns = [
    { key: 'name', label: 'Exam Name' },
    { key: 'course', label: 'Course', render: (e) => e.course?.name || '-' },
    { key: 'examType', label: 'Type', render: (e) => <span className="badge-blue capitalize">{e.examType}</span> },
    { key: 'date', label: 'Date', render: (e) => new Date(e.date).toLocaleDateString() },
    { key: 'totalMarks', label: 'Total Marks' },
    { key: 'duration', label: 'Duration', render: (e) => `${e.duration} min` },
    { key: 'actions', label: 'Actions', render: (ex) => (
      <div className="flex gap-2">
        <button onClick={() => { setForm({name:ex.name,course:ex.course?._id||'',date:ex.date?.split('T')[0],totalMarks:ex.totalMarks,duration:ex.duration,examType:ex.examType}); setModal({open:true,data:ex}); }} className="p-1.5 hover:bg-blue-50 rounded text-blue-600"><Edit size={14} /></button>
        <button onClick={async () => { if(confirm('Delete?')) { await api.delete(`/exams/${ex._id}`); toast.success('Deleted'); load(); }}} className="p-1.5 hover:bg-red-50 rounded text-red-600"><Trash2 size={14} /></button>
      </div>
    )},
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <button onClick={() => { setForm({name:'',course:'',date:'',totalMarks:100,duration:180,examType:'midterm'}); setModal({open:true,data:null}); }} className="btn-primary flex items-center gap-2">
          <Plus size={16} /> Schedule Exam
        </button>
      </div>
      <div className="card p-0 overflow-hidden">
        <Table columns={columns} data={exams} loading={loading} />
      </div>
      <Modal open={modal.open} onClose={() => setModal({open:false,data:null})} title={modal.data ? 'Edit Exam' : 'Schedule Exam'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div><label className="label">Exam Name</label><input className="input" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} required /></div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Course</label>
              <select className="input" value={form.course} onChange={e=>setForm({...form,course:e.target.value})} required>
                <option value="">Select</option>
                {courses.map(c=><option key={c._id} value={c._id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Type</label>
              <select className="input" value={form.examType} onChange={e=>setForm({...form,examType:e.target.value})}>
                {['midterm','final','quiz','assignment'].map(t=><option key={t} className="capitalize">{t}</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div><label className="label">Date</label><input type="date" className="input" value={form.date} onChange={e=>setForm({...form,date:e.target.value})} required /></div>
            <div><label className="label">Total Marks</label><input type="number" className="input" value={form.totalMarks} onChange={e=>setForm({...form,totalMarks:Number(e.target.value)})} /></div>
            <div><label className="label">Duration (min)</label><input type="number" className="input" value={form.duration} onChange={e=>setForm({...form,duration:Number(e.target.value)})} /></div>
          </div>
          <div className="flex gap-3 justify-end pt-2">
            <button type="button" onClick={() => setModal({open:false,data:null})} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary">{modal.data ? 'Update' : 'Create'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
