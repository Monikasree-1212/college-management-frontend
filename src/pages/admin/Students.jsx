import { useEffect, useState } from 'react';
import { Users, Edit, Trash2 } from 'lucide-react';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import Table from '../../components/shared/Table';
import Modal from '../../components/shared/Modal';
import PageHeader from '../../components/shared/PageHeader';

const AVATAR_BG = 'linear-gradient(135deg,#1d4ed8,#3b82f6)';

export default function AdminStudents() {
  const [students,    setStudents]    = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [search,      setSearch]      = useState('');
  const [modal,       setModal]       = useState({ open: false, data: null });
  const [form,        setForm]        = useState({ name:'', email:'', password:'', rollNumber:'', semester:1, department:'' });

  const load = async () => {
    setLoading(true);
    try {
      const [s, d] = await Promise.all([api.get('/students'), api.get('/departments')]);
      setStudents(s.data); setDepartments(d.data);
    } catch { toast.error('Failed to load data'); }
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const openAdd  = () => { setForm({ name:'', email:'', password:'', rollNumber:'', semester:1, department:'' }); setModal({ open:true, data:null }); };
  const openEdit = (s) => { setForm({ name:s.user?.name, email:s.user?.email, password:'', rollNumber:s.rollNumber, semester:s.semester, department:s.department?._id||'' }); setModal({ open:true, data:s }); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (modal.data) await api.put(`/students/${modal.data._id}`, { semester: form.semester, department: form.department });
      else            await api.post('/auth/register', { ...form, role: 'student' });
      toast.success(modal.data ? 'Student updated' : 'Student added successfully');
      setModal({ open:false, data:null }); load();
    } catch (err) { toast.error(err.response?.data?.message || 'Operation failed'); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Permanently delete this student?')) return;
    try { await api.delete(`/students/${id}`); toast.success('Student deleted'); load(); }
    catch { toast.error('Failed to delete'); }
  };

  const filtered = students.filter(s =>
    s.user?.name?.toLowerCase().includes(search.toLowerCase()) ||
    s.rollNumber?.toLowerCase().includes(search.toLowerCase()) ||
    s.department?.name?.toLowerCase().includes(search.toLowerCase())
  );

  const columns = [
    {
      key: 'student', label: 'Student',
      render: s => (
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0"
            style={{ background: AVATAR_BG }}>
            {s.user?.name?.[0]?.toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="font-semibold text-sm text-white truncate">{s.user?.name}</p>
            <p className="text-xs truncate" style={{ color: 'rgba(255,255,255,0.35)' }}>{s.user?.email}</p>
          </div>
        </div>
      ),
    },
    { key: 'rollNumber', label: 'Roll No',    render: s => <span className="badge-gold">{s.rollNumber}</span> },
    { key: 'department', label: 'Department', render: s => <span className="text-white/70 text-sm">{s.department?.name || '—'}</span> },
    { key: 'semester',   label: 'Semester',   render: s => <span className="badge-blue">Sem {s.semester}</span> },
    { key: 'status',     label: 'Status',     render: s => <span className={s.user?.isActive ? 'badge-green' : 'badge-red'}>{s.user?.isActive ? 'Active' : 'Inactive'}</span> },
    {
      key: 'actions', label: 'Actions',
      render: s => (
        <div className="flex items-center gap-2">
          <button onClick={() => openEdit(s)}
            className="p-2 rounded-lg transition-all duration-200"
            style={{ background:'rgba(59,130,246,0.12)', border:'1px solid rgba(59,130,246,0.25)' }}
            onMouseEnter={e => e.currentTarget.style.background = 'rgba(59,130,246,0.22)'}
            onMouseLeave={e => e.currentTarget.style.background = 'rgba(59,130,246,0.12)'}>
            <Edit size={13} style={{ color:'#93c5fd' }} />
          </button>
          <button onClick={() => handleDelete(s._id)}
            className="p-2 rounded-lg transition-all duration-200"
            style={{ background:'rgba(239,68,68,0.12)', border:'1px solid rgba(239,68,68,0.25)' }}
            onMouseEnter={e => e.currentTarget.style.background = 'rgba(239,68,68,0.22)'}
            onMouseLeave={e => e.currentTarget.style.background = 'rgba(239,68,68,0.12)'}>
            <Trash2 size={13} style={{ color:'#fca5a5' }} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5 animate-fade-in">
      <PageHeader
        subtitle="Management"
        title="Students"
        icon={Users}
        searchValue={search}
        onSearch={setSearch}
        searchPlaceholder="Search by name, roll no…"
        onAdd={openAdd}
        addLabel="Add Student"
        count={filtered.length}
        countLabel="students found"
      />

      <div className="card p-0 overflow-hidden">
        <Table columns={columns} data={filtered} loading={loading} />
      </div>

      <Modal
        open={modal.open}
        onClose={() => setModal({ open:false, data:null })}
        title={modal.data ? 'Edit Student' : 'Add New Student'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {!modal.data && (
            <>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="label">Full Name</label><input className="input" placeholder="e.g. Alice Johnson" value={form.name} onChange={e => setForm({...form, name:e.target.value})} required /></div>
                <div><label className="label">Roll Number</label><input className="input" placeholder="e.g. CS2024001" value={form.rollNumber} onChange={e => setForm({...form, rollNumber:e.target.value})} required /></div>
              </div>
              <div><label className="label">Email Address</label><input type="email" className="input" placeholder="student@globalpathway.edu" value={form.email} onChange={e => setForm({...form, email:e.target.value})} required /></div>
              <div><label className="label">Password</label><input type="password" className="input" placeholder="Min. 6 characters" value={form.password} onChange={e => setForm({...form, password:e.target.value})} required /></div>
            </>
          )}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Semester</label>
              <select className="input" value={form.semester} onChange={e => setForm({...form, semester:Number(e.target.value)})}>
                {[1,2,3,4,5,6,7,8].map(s => <option key={s} value={s} style={{background:'#080e3b'}}>Semester {s}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Department</label>
              <select className="input" value={form.department} onChange={e => setForm({...form, department:e.target.value})}>
                <option value="" style={{background:'#080e3b'}}>Select Department</option>
                {departments.map(d => <option key={d._id} value={d._id} style={{background:'#080e3b'}}>{d.name}</option>)}
              </select>
            </div>
          </div>
          <div className="flex gap-3 justify-end pt-3" style={{ borderTop:'1px solid rgba(255,255,255,0.07)' }}>
            <button type="button" onClick={() => setModal({open:false, data:null})} className="btn-ghost text-sm px-5 py-2">Cancel</button>
            <button type="submit" className="btn-gold text-sm px-5 py-2" style={{ background:'linear-gradient(135deg,#b8901f,#ffca28)' }}>
              {modal.data ? 'Save Changes' : 'Add Student'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
