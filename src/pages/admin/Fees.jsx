import { useEffect, useState } from 'react';
import { Plus, CheckCircle } from 'lucide-react';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import Table from '../../components/shared/Table';
import Modal from '../../components/shared/Modal';

export default function AdminFees() {
  const [fees, setFees] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState({ open: false, data: null, type: '' });
  const [form, setForm] = useState({ student:'', feeType:'tuition', amount:'', dueDate:'', semester:1 });

  const load = async () => {
    setLoading(true);
    try {
      const [f, s] = await Promise.all([api.get('/fees'), api.get('/students')]);
      setFees(f.data); setStudents(s.data);
    } catch { toast.error('Failed'); }
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/fees', form);
      toast.success('Fee record created');
      setModal({ open: false, data: null, type: '' }); load();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const handleMarkPaid = async (feeId) => {
    try {
      await api.put(`/fees/${feeId}`, { status: 'paid', transactionId: `TXN${Date.now()}` });
      toast.success('Marked as paid'); load();
    } catch { toast.error('Failed'); }
  };

  const statusBadge = (s) => {
    if (s === 'paid') return <span className="badge-green">Paid</span>;
    if (s === 'overdue') return <span className="badge-red">Overdue</span>;
    return <span className="badge-yellow">Pending</span>;
  };

  const columns = [
    { key: 'student', label: 'Student', render: (f) => f.student?.user?.name || '-' },
    { key: 'feeType', label: 'Type', render: (f) => <span className="capitalize">{f.feeType}</span> },
    { key: 'amount', label: 'Amount', render: (f) => `₹${f.amount.toLocaleString()}` },
    { key: 'dueDate', label: 'Due Date', render: (f) => new Date(f.dueDate).toLocaleDateString() },
    { key: 'status', label: 'Status', render: (f) => statusBadge(f.status) },
    { key: 'actions', label: 'Actions', render: (f) => f.status !== 'paid' && (
      <button onClick={() => handleMarkPaid(f._id)} className="flex items-center gap-1 text-xs text-green-600 hover:text-green-700 font-medium">
        <CheckCircle size={14} /> Mark Paid
      </button>
    )},
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <button onClick={() => setModal({open:true,data:null,type:'create'})} className="btn-primary flex items-center gap-2">
          <Plus size={16} /> Add Fee Record
        </button>
      </div>
      <div className="card p-0 overflow-hidden">
        <Table columns={columns} data={fees} loading={loading} />
      </div>
      <Modal open={modal.open} onClose={() => setModal({open:false,data:null,type:''})} title="Add Fee Record">
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="label">Student</label>
            <select className="input" value={form.student} onChange={e=>setForm({...form,student:e.target.value})} required>
              <option value="">Select Student</option>
              {students.map(s=><option key={s._id} value={s._id}>{s.user?.name} ({s.rollNumber})</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Fee Type</label>
              <select className="input" value={form.feeType} onChange={e=>setForm({...form,feeType:e.target.value})}>
                {['tuition','hostel','transport','library','exam'].map(t=><option key={t} className="capitalize">{t}</option>)}
              </select>
            </div>
            <div><label className="label">Amount (₹)</label><input type="number" className="input" value={form.amount} onChange={e=>setForm({...form,amount:e.target.value})} required /></div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="label">Due Date</label><input type="date" className="input" value={form.dueDate} onChange={e=>setForm({...form,dueDate:e.target.value})} required /></div>
            <div><label className="label">Semester</label>
              <select className="input" value={form.semester} onChange={e=>setForm({...form,semester:Number(e.target.value)})}>
                {[1,2,3,4,5,6,7,8].map(s=><option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <div className="flex gap-3 justify-end pt-2">
            <button type="button" onClick={() => setModal({open:false,data:null,type:''})} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary">Create</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
