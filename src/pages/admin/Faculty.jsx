import { useEffect, useState } from 'react';
import { Plus, Search, Edit, Trash2, BookOpen, X } from 'lucide-react';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import Table from '../../components/shared/Table';
import Modal from '../../components/shared/Modal';

export default function AdminFaculty() {
  const [faculty, setFaculty]         = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading]         = useState(true);
  const [search, setSearch]           = useState('');
  const [modal, setModal]             = useState({ open: false, data: null });
  const [coursesModal, setCoursesModal] = useState({ open: false, faculty: null, courses: [], loading: false });
  const [form, setForm] = useState({
    name:'', email:'', password:'', employeeId:'',
    department:'', designation:'Assistant Professor', qualification:'', experience: 0,
  });

  const load = async () => {
    setLoading(true);
    try {
      const [f, d] = await Promise.all([api.get('/faculty'), api.get('/departments')]);
      setFaculty(f.data); setDepartments(d.data);
    } catch { toast.error('Failed to load'); }
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const openCoursesModal = async (f) => {
    setCoursesModal({ open: true, faculty: f, courses: [], loading: true });
    try {
      const { data } = await api.get(`/faculty/${f._id}/courses`);
      setCoursesModal(prev => ({ ...prev, courses: data, loading: false }));
    } catch {
      toast.error('Failed to load courses');
      setCoursesModal(prev => ({ ...prev, loading: false }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (modal.data) {
        await api.put(`/faculty/${modal.data._id}`, {
          designation: form.designation, department: form.department,
          qualification: form.qualification, experience: form.experience,
        });
        toast.success('Faculty updated');
      } else {
        await api.post('/auth/register', { ...form, role: 'faculty' });
        toast.success('Faculty added');
      }
      setModal({ open: false, data: null }); load();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this faculty member?')) return;
    try { await api.delete(`/faculty/${id}`); toast.success('Deleted'); load(); }
    catch { toast.error('Failed'); }
  };

  const filtered = faculty.filter(f =>
    f.user?.name?.toLowerCase().includes(search.toLowerCase()) ||
    f.employeeId?.toLowerCase().includes(search.toLowerCase())
  );

  const columns = [
    { key: 'name', label: 'Name',
      render: (f) => (
        <div>
          <p className="font-medium text-white/85">{f.user?.name}</p>
          <p className="text-xs text-white/35">{f.user?.email}</p>
        </div>
      )},
    { key: 'employeeId', label: 'Employee ID',
      render: (f) => <span className="font-mono text-xs text-white/60">{f.employeeId}</span> },
    { key: 'department', label: 'Department',
      render: (f) => f.department?.name || '—' },
    { key: 'designation', label: 'Designation',
      render: (f) => <span className="badge-blue text-xs">{f.designation}</span> },
    { key: 'courses', label: 'Assigned Courses',
      render: (f) => {
        const count = f.assignedCourseCount ?? f.courses?.length ?? 0;
        return (
          <button
            onClick={() => openCoursesModal(f)}
            title="View assigned courses"
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold transition-all hover:scale-105"
            style={{
              background: count > 0 ? 'rgba(201,162,39,0.15)' : 'rgba(255,255,255,0.05)',
              color:      count > 0 ? '#c9a227' : 'rgba(255,255,255,0.3)',
              border:     count > 0 ? '1px solid rgba(201,162,39,0.35)' : '1px solid rgba(255,255,255,0.1)',
            }}>
            <BookOpen size={11} />
            {count} {count === 1 ? 'course' : 'courses'}
          </button>
        );
      }},
    { key: 'status', label: 'Status',
      render: (f) => (
        <span className={f.user?.isActive ? 'badge-green' : 'badge-red'}>
          {f.user?.isActive ? 'Active' : 'Inactive'}
        </span>
      )},
    { key: 'actions', label: 'Actions',
      render: (f) => (
        <div className="flex gap-2">
          <button
            onClick={() => {
              setForm({ name:f.user?.name, email:f.user?.email, password:'', employeeId:f.employeeId,
                department:f.department?._id||'', designation:f.designation,
                qualification:f.qualification||'', experience:f.experience||0 });
              setModal({ open:true, data:f });
            }}
            className="p-1.5 rounded hover:bg-white/10 text-blue-400 transition-colors">
            <Edit size={14} />
          </button>
          <button
            onClick={() => handleDelete(f._id)}
            className="p-1.5 rounded hover:bg-white/10 text-red-400 transition-colors">
            <Trash2 size={14} />
          </button>
        </div>
      )},
  ];

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
          <input className="input pl-9" placeholder="Search by name or employee ID..."
            value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <button
          onClick={() => {
            setForm({ name:'', email:'', password:'', employeeId:'', department:'',
              designation:'Assistant Professor', qualification:'', experience:0 });
            setModal({ open:true, data:null });
          }}
          className="btn-gold flex items-center gap-2 text-sm"
          style={{ background:'linear-gradient(135deg,#c9a227,#ffca28)', color:'#0a1628' }}>
          <Plus size={16} /> Add Faculty
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total Faculty',    value: faculty.length,                                                              color: '#c9a227' },
          { label: 'Active',           value: faculty.filter(f => f.user?.isActive).length,                               color: '#4ade80' },
          { label: 'Total Courses',    value: faculty.reduce((s,f) => s + (f.assignedCourseCount ?? f.courses?.length ?? 0), 0), color: '#60a5fa' },
          { label: 'Departments',      value: new Set(faculty.map(f => f.department?._id).filter(Boolean)).size,          color: '#a78bfa' },
        ].map(s => (
          <div key={s.label} className="card text-center py-4">
            <p className="text-2xl font-bold mb-1" style={{ color: s.color }}>{s.value}</p>
            <p className="text-white/40 text-xs">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="card p-0 overflow-hidden">
        <Table columns={columns} data={filtered} loading={loading} />
      </div>

      {/* Add / Edit Modal */}
      <Modal open={modal.open} onClose={() => setModal({ open:false, data:null })}
        title={modal.data ? 'Edit Faculty' : 'Add Faculty'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          {!modal.data && (
            <>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="label">Full Name</label>
                  <input className="input" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} required /></div>
                <div><label className="label">Employee ID</label>
                  <input className="input" value={form.employeeId} onChange={e=>setForm({...form,employeeId:e.target.value})} required /></div>
              </div>
              <div><label className="label">Email</label>
                <input type="email" className="input" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} required /></div>
              <div><label className="label">Password</label>
                <input type="password" className="input" value={form.password} onChange={e=>setForm({...form,password:e.target.value})} required /></div>
            </>
          )}
          <div className="grid grid-cols-2 gap-4">
            <div><label className="label">Department</label>
              <select className="input" value={form.department} onChange={e=>setForm({...form,department:e.target.value})}>
                <option value="">Select</option>
                {departments.map(d => <option key={d._id} value={d._id}>{d.name}</option>)}
              </select></div>
            <div><label className="label">Designation</label>
              <select className="input" value={form.designation} onChange={e=>setForm({...form,designation:e.target.value})}>
                {['Assistant Professor','Associate Professor','Professor','HOD','Dean'].map(d => <option key={d}>{d}</option>)}
              </select></div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="label">Qualification</label>
              <input className="input" value={form.qualification} onChange={e=>setForm({...form,qualification:e.target.value})} /></div>
            <div><label className="label">Experience (yrs)</label>
              <input type="number" className="input" value={form.experience} onChange={e=>setForm({...form,experience:Number(e.target.value)})} /></div>
          </div>
          <div className="flex gap-3 justify-end pt-2">
            <button type="button" onClick={() => setModal({open:false,data:null})} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary">{modal.data ? 'Update' : 'Add Faculty'}</button>
          </div>
        </form>
      </Modal>

      {/* Assigned Courses Modal */}
      {coursesModal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(6px)' }}>
          <div className="w-full max-w-lg rounded-2xl overflow-hidden"
            style={{ background: '#0d1433', border: '1px solid rgba(201,162,39,0.25)', boxShadow: '0 32px 80px rgba(0,0,0,0.6)' }}>

            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4"
              style={{ borderBottom: '1px solid rgba(201,162,39,0.15)' }}>
              <div>
                <p className="section-subtitle text-xs mb-0.5">Assigned Courses</p>
                <h3 className="text-white font-semibold flex items-center gap-2">
                  <BookOpen size={15} style={{ color: '#c9a227' }} />
                  {coursesModal.faculty?.user?.name}
                </h3>
              </div>
              <button onClick={() => setCoursesModal({ open:false, faculty:null, courses:[], loading:false })}
                className="p-1.5 rounded-lg hover:bg-white/10 text-white/40 hover:text-white/80 transition-colors">
                <X size={16} />
              </button>
            </div>

            {/* Body */}
            <div className="p-5">
              {coursesModal.loading ? (
                <div className="flex items-center justify-center py-12">
                  <div className="w-7 h-7 border-2 border-white/10 border-t-yellow-400 rounded-full animate-spin" />
                </div>
              ) : coursesModal.courses.length === 0 ? (
                <div className="text-center py-10">
                  <BookOpen size={36} className="mx-auto mb-3 text-white/15" />
                  <p className="text-white/30 text-sm">No courses assigned to this faculty</p>
                  <p className="text-white/20 text-xs mt-1">Assign courses via Course Management</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {coursesModal.courses.map(c => (
                    <div key={c._id} className="p-4 rounded-xl"
                      style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="font-semibold text-white/90 text-sm">{c.name}</p>
                          <p className="text-xs font-mono mt-0.5" style={{ color: '#c9a227' }}>{c.code}</p>
                        </div>
                        <div className="flex gap-1.5 shrink-0">
                          <span className="badge-gold text-xs">Sem {c.semester}</span>
                          <span className="badge-blue text-xs">{c.credits} cr</span>
                        </div>
                      </div>
                      <div className="flex items-center justify-between mt-2 pt-2"
                        style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                        <span className="text-xs text-white/35">{c.department?.name || '—'}</span>
                        <span className="text-xs font-semibold"
                          style={{ color: c.studentCount > 0 ? '#4ade80' : 'rgba(255,255,255,0.3)' }}>
                          {c.studentCount} {c.studentCount === 1 ? 'student' : 'students'} enrolled
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
