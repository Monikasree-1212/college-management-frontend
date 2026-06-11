import { useEffect, useState } from 'react';
import { Plus, Edit, Trash2 } from 'lucide-react';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import Modal from '../../components/shared/Modal';
import Table from '../../components/shared/Table';

export default function AdminDepartments() {
  const [departments, setDepartments] = useState([]);
  const [faculty, setFaculty] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState({ open: false, data: null });
  const [form, setForm] = useState({ name: '', code: '', head: '', description: '' });

  const load = async () => {
    setLoading(true);
    try {
      const [d, f] = await Promise.all([api.get('/departments'), api.get('/faculty')]);
      setDepartments(d.data); setFaculty(f.data);
    } catch { toast.error('Failed'); }
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      modal.data ? await api.put(`/departments/${modal.data._id}`, form) : await api.post('/departments', form);
      toast.success(modal.data ? 'Updated' : 'Created');
      setModal({ open: false, data: null }); load();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const columns = [
    { key: 'name', label: 'Department Name', render: (d) => <div><p className="font-medium">{d.name}</p><p className="text-xs text-gray-400">{d.code}</p></div> },
    { key: 'head', label: 'Head', render: (d) => d.head?.user?.name || 'Not assigned' },
    { key: 'description', label: 'Description', render: (d) => d.description || '-' },
    { key: 'actions', label: 'Actions', render: (d) => (
      <div className="flex gap-2">
        <button onClick={() => { setForm({name:d.name,code:d.code,head:d.head?._id||'',description:d.description||''}); setModal({open:true,data:d}); }} className="p-1.5 hover:bg-blue-50 rounded text-blue-600"><Edit size={14} /></button>
        <button onClick={async () => { if(confirm('Delete?')) { await api.delete(`/departments/${d._id}`); toast.success('Deleted'); load(); }}} className="p-1.5 hover:bg-red-50 rounded text-red-600"><Trash2 size={14} /></button>
      </div>
    )},
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <button onClick={() => { setForm({name:'',code:'',head:'',description:''}); setModal({open:true,data:null}); }} className="btn-primary flex items-center gap-2">
          <Plus size={16} /> Add Department
        </button>
      </div>
      <div className="card p-0 overflow-hidden">
        <Table columns={columns} data={departments} loading={loading} />
      </div>
      <Modal open={modal.open} onClose={() => setModal({open:false,data:null})} title={modal.data ? 'Edit Department' : 'Add Department'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div><label className="label">Name</label><input className="input" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} required /></div>
            <div><label className="label">Code</label><input className="input" value={form.code} onChange={e=>setForm({...form,code:e.target.value})} required /></div>
          </div>
          <div>
            <label className="label">Head of Department</label>
            <select className="input" value={form.head} onChange={e=>setForm({...form,head:e.target.value})}>
              <option value="">Select Faculty</option>
              {faculty.map(f=><option key={f._id} value={f._id}>{f.user?.name}</option>)}
            </select>
          </div>
          <div><label className="label">Description</label><textarea className="input" rows={2} value={form.description} onChange={e=>setForm({...form,description:e.target.value})} /></div>
          <div className="flex gap-3 justify-end pt-2">
            <button type="button" onClick={() => setModal({open:false,data:null})} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary">{modal.data ? 'Update' : 'Create'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
