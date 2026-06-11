import { useEffect, useState } from 'react';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import Modal from '../../components/shared/Modal';
import { Plus, Bell } from 'lucide-react';

export default function FacultyAnnouncements() {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ title: '', content: '', targetAudience: 'students', priority: 'medium' });

  const load = async () => {
    setLoading(true);
    try { const { data } = await api.get('/announcements'); setAnnouncements(data); }
    catch { toast.error('Failed'); }
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/announcements', form);
      toast.success('Announcement posted');
      setModal(false); load();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <button onClick={() => { setForm({title:'',content:'',targetAudience:'students',priority:'medium'}); setModal(true); }} className="btn-primary flex items-center gap-2">
          <Plus size={16} /> Post Announcement
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div></div>
      ) : (
        <div className="space-y-4">
          {announcements.map((a) => (
            <div key={a._id} className="card">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-blue-50 rounded-lg"><Bell size={16} className="text-blue-600" /></div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-semibold text-gray-800 dark:text-gray-100">{a.title}</h3>
                    <span className={`text-xs px-2 py-0.5 rounded font-medium ${a.priority==='high'?'badge-red':a.priority==='medium'?'badge-yellow':'badge-blue'}`}>{a.priority}</span>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-300">{a.content}</p>
                  <p className="text-xs text-gray-400 mt-2">By {a.author?.name} · {new Date(a.createdAt).toLocaleDateString()}</p>
                </div>
              </div>
            </div>
          ))}
          {announcements.length === 0 && <div className="card text-center py-12 text-gray-400">No announcements</div>}
        </div>
      )}

      <Modal open={modal} onClose={() => setModal(false)} title="Post Announcement">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div><label className="label">Title</label><input className="input" value={form.title} onChange={e=>setForm({...form,title:e.target.value})} required /></div>
          <div><label className="label">Content</label><textarea className="input" rows={4} value={form.content} onChange={e=>setForm({...form,content:e.target.value})} required /></div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Target Audience</label>
              <select className="input" value={form.targetAudience} onChange={e=>setForm({...form,targetAudience:e.target.value})}>
                <option value="students">Students</option>
                <option value="all">All</option>
              </select>
            </div>
            <div>
              <label className="label">Priority</label>
              <select className="input" value={form.priority} onChange={e=>setForm({...form,priority:e.target.value})}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
          </div>
          <div className="flex gap-3 justify-end">
            <button type="button" onClick={() => setModal(false)} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary">Post</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
