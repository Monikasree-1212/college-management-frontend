import { useEffect, useState } from 'react';
import { Plus, Edit, Trash2, Users, UserPlus, UserMinus, Eye } from 'lucide-react';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import Table from '../../components/shared/Table';
import Modal from '../../components/shared/Modal';

export default function AdminCourses() {
  const [courses, setCourses]         = useState([]);
  const [departments, setDepartments] = useState([]);
  const [faculty, setFaculty]         = useState([]);
  const [allStudents, setAllStudents] = useState([]);
  const [loading, setLoading]         = useState(true);
  const [modal, setModal]             = useState({ open: false, data: null });
  const [enrollModal, setEnrollModal] = useState({ open: false, course: null });
  const [form, setForm]               = useState({ name:'', code:'', department:'', faculty:'', semester:1, credits:3, description:'' });
  const [enrollSearch, setEnrollSearch] = useState('');
  const [enrollSaving, setEnrollSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const [c, d, f, s] = await Promise.all([
        api.get('/courses'), api.get('/departments'),
        api.get('/faculty'), api.get('/students'),
      ]);
      setCourses(c.data); setDepartments(d.data);
      setFaculty(f.data); setAllStudents(s.data);
    } catch { toast.error('Failed to load'); }
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const openAdd  = () => { setForm({ name:'', code:'', department:'', faculty:'', semester:1, credits:3, description:'' }); setModal({ open:true, data:null }); };
  const openEdit = (c) => {
    setForm({ name:c.name, code:c.code, department:c.department?._id||'', faculty:c.faculty?._id||'', semester:c.semester, credits:c.credits, description:c.description||'' });
    setModal({ open:true, data:c });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      modal.data ? await api.put(`/courses/${modal.data._id}`, form) : await api.post('/courses', form);
      toast.success(modal.data ? 'Course updated' : 'Course created');
      setModal({ open:false, data:null }); load();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const handleDelete = async (c) => {
    if (!confirm(`Delete "${c.name}"?`)) return;
    try { await api.delete(`/courses/${c._id}`); toast.success('Deleted'); load(); }
    catch { toast.error('Delete failed'); }
  };

  // Enrollment helpers
  const enrolledIds = (course) => new Set((course?.students || []).map(s => s._id || s));

  const handleEnroll = async (student, course) => {
    setEnrollSaving(true);
    try {
      const res = await api.post(`/courses/${course._id}/enroll`, { studentIds: [student._id] });
      setCourses(prev => prev.map(c => c._id === course._id ? res.data : c));
      setEnrollModal(prev => ({ ...prev, course: res.data }));
      toast.success(`${student.user?.name} enrolled`);
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    setEnrollSaving(false);
  };

  const handleRemove = async (studentId, course) => {
    setEnrollSaving(true);
    try {
      const res = await api.delete(`/courses/${course._id}/enroll/${studentId}`);
      setCourses(prev => prev.map(c => c._id === course._id ? res.data : c));
      setEnrollModal(prev => ({ ...prev, course: res.data }));
      toast.success('Student removed');
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    setEnrollSaving(false);
  };

  const filteredStudents = enrollSearch.trim()
    ? allStudents.filter(s =>
        s.user?.name?.toLowerCase().includes(enrollSearch.toLowerCase()) ||
        s.rollNumber?.toLowerCase().includes(enrollSearch.toLowerCase()))
    : allStudents;

  const columns = [
    { key: 'name', label: 'Course Name',
      render: (c) => <div><p className="font-medium text-white/85">{c.name}</p><p className="text-xs text-white/35">{c.code}</p></div> },
    { key: 'department', label: 'Department', render: (c) => c.department?.name || '—' },
    { key: 'faculty',    label: 'Faculty',    render: (c) => c.faculty?.user?.name || '—' },
    { key: 'semester',   label: 'Semester',   render: (c) => `Sem ${c.semester}` },
    { key: 'credits',    label: 'Credits' },
    { key: 'students',   label: 'Students',
      render: (c) => (
        <span className="badge-gold">{(c.students || []).length} enrolled</span>
      )},
    { key: 'actions',    label: 'Actions',
      render: (c) => (
        <div className="flex gap-2">
          <button title="Manage Enrollment"
            onClick={() => setEnrollModal({ open:true, course:c })}
            className="p-1.5 rounded hover:bg-white/10 text-green-400 transition-colors">
            <Users size={14} />
          </button>
          <button title="Edit"
            onClick={() => openEdit(c)}
            className="p-1.5 rounded hover:bg-white/10 text-blue-400 transition-colors">
            <Edit size={14} />
          </button>
          <button title="Delete"
            onClick={() => handleDelete(c)}
            className="p-1.5 rounded hover:bg-white/10 text-red-400 transition-colors">
            <Trash2 size={14} />
          </button>
        </div>
      )},
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <p className="section-subtitle text-xs mb-1">Academic</p>
          <h2 className="text-xl font-bold text-white">Course Management</h2>
        </div>
        <button onClick={openAdd} className="btn-gold flex items-center gap-2 text-sm"
          style={{ background:'linear-gradient(135deg,#c9a227,#ffca28)', color:'#0a1628' }}>
          <Plus size={16} /> Add Course
        </button>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label:'Total Courses',   value: courses.length,                                          color:'#c9a227' },
          { label:'Total Enrolled',  value: courses.reduce((s,c) => s+(c.students?.length||0), 0),   color:'#4ade80' },
          { label:'With Faculty',    value: courses.filter(c=>c.faculty).length,                     color:'#60a5fa' },
          { label:'Departments',     value: new Set(courses.map(c=>c.department?._id)).size,          color:'#a78bfa' },
        ].map((s) => (
          <div key={s.label} className="card text-center py-4">
            <p className="text-2xl font-bold mb-1" style={{ color:s.color }}>{s.value}</p>
            <p className="text-white/40 text-xs">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="card p-0 overflow-hidden">
        <Table columns={columns} data={courses} loading={loading} />
      </div>

      {/* Add / Edit Modal */}
      <Modal open={modal.open} onClose={() => setModal({open:false,data:null})}
        title={modal.data ? 'Edit Course' : 'Add Course'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div><label className="label">Course Name</label>
              <input className="input" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} required /></div>
            <div><label className="label">Code</label>
              <input className="input" value={form.code} onChange={e=>setForm({...form,code:e.target.value})} required /></div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="label">Department</label>
              <select className="input" value={form.department} onChange={e=>setForm({...form,department:e.target.value})}>
                <option value="">Select</option>
                {departments.map(d=><option key={d._id} value={d._id}>{d.name}</option>)}
              </select></div>
            <div><label className="label">Faculty</label>
              <select className="input" value={form.faculty} onChange={e=>setForm({...form,faculty:e.target.value})}>
                <option value="">Select</option>
                {faculty.map(f=><option key={f._id} value={f._id}>{f.user?.name}</option>)}
              </select></div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="label">Semester</label>
              <select className="input" value={form.semester} onChange={e=>setForm({...form,semester:Number(e.target.value)})}>
                {[1,2,3,4,5,6,7,8].map(s=><option key={s} value={s}>Semester {s}</option>)}
              </select></div>
            <div><label className="label">Credits</label>
              <input type="number" className="input" value={form.credits} onChange={e=>setForm({...form,credits:Number(e.target.value)})} /></div>
          </div>
          <div><label className="label">Description</label>
            <textarea className="input" rows={2} value={form.description} onChange={e=>setForm({...form,description:e.target.value})} /></div>
          <div className="flex gap-3 justify-end pt-2">
            <button type="button" onClick={()=>setModal({open:false,data:null})} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary">{modal.data ? 'Update' : 'Create'}</button>
          </div>
        </form>
      </Modal>

      {/* Enrollment Modal */}
      <Modal open={enrollModal.open} onClose={() => { setEnrollModal({open:false,course:null}); setEnrollSearch(''); }}
        title={`Manage Enrollment — ${enrollModal.course?.name || ''}`}>
        <div className="space-y-4">
          {/* Search */}
          <input className="input" placeholder="Search students by name or roll number..."
            value={enrollSearch} onChange={e=>setEnrollSearch(e.target.value)} />

          {/* Currently enrolled */}
          {(enrollModal.course?.students || []).length > 0 && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider mb-2" style={{color:'rgba(201,162,39,0.7)'}}>
                Enrolled ({enrollModal.course.students.length})
              </p>
              <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                {enrollModal.course.students.map(s => (
                  <div key={s._id} className="flex items-center justify-between px-3 py-2 rounded-lg"
                    style={{background:'rgba(74,222,128,0.08)', border:'1px solid rgba(74,222,128,0.2)'}}>
                    <div>
                      <p className="text-sm font-medium text-white/85">{s.user?.name}</p>
                      <p className="text-xs text-white/35">{s.rollNumber}</p>
                    </div>
                    <button disabled={enrollSaving}
                      onClick={() => handleRemove(s._id, enrollModal.course)}
                      className="p-1 rounded text-red-400 hover:bg-red-500/20 transition-colors disabled:opacity-40">
                      <UserMinus size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Available to enroll */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider mb-2" style={{color:'rgba(201,162,39,0.7)'}}>
              Available Students
            </p>
            <div className="space-y-1.5 max-h-52 overflow-y-auto pr-1">
              {filteredStudents
                .filter(s => !enrolledIds(enrollModal.course).has(s._id))
                .map(s => (
                  <div key={s._id} className="flex items-center justify-between px-3 py-2 rounded-lg"
                    style={{background:'rgba(255,255,255,0.04)', border:'1px solid rgba(255,255,255,0.07)'}}>
                    <div>
                      <p className="text-sm font-medium text-white/85">{s.user?.name}</p>
                      <p className="text-xs text-white/35">{s.rollNumber} · Sem {s.semester}</p>
                    </div>
                    <button disabled={enrollSaving}
                      onClick={() => handleEnroll(s, enrollModal.course)}
                      className="p-1 rounded text-green-400 hover:bg-green-500/20 transition-colors disabled:opacity-40">
                      <UserPlus size={14} />
                    </button>
                  </div>
                ))}
              {filteredStudents.filter(s => !enrolledIds(enrollModal.course).has(s._id)).length === 0 && (
                <p className="text-white/30 text-sm text-center py-4">No available students</p>
              )}
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
}
