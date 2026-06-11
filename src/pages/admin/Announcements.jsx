import { useEffect, useState } from 'react';
import { Plus, Trash2, Bell, AlertCircle } from 'lucide-react';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import Modal from '../../components/shared/Modal';

export default function AdminAnnouncements() {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal]     = useState(false);
  const [form, setForm]       = useState({ title:'', content:'', targetAudience:'all', priority:'medium' });

  const load = async () => {
    setLoading(true);
    try { const { data } = await api.get('/announcements'); setAnnouncements(data); }
    catch { toast.error('Failed'); }
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try { await api.post('/announcements', form); toast.success('Posted'); setModal(false); load(); }
    catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete?')) return;
    try { await api.delete(`/announcements/${id}`); toast.success('Deleted'); load(); }
    catch { toast.error('Failed'); }
  };

  const priorityStyle = (p) => ({
    high:   { bg:'rgba(239,68,68,0.12)',   border:'rgba(239,68,68,0.3)',   dot:'#ef4444', badge:'badge-red' },
    medium: { bg:'rgba(255,202,40,0.10)',  border:'rgba(255,202,40,0.25)', dot:'#ffca28', badge:'badge-yellow' },
    low:    { bg:'rgba(59,130,246,0.10)',  border:'rgba(59,130,246,0.25)', dot:'#3b82f6', badge:'badge-blue' },
  }[p] || {});

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <p className="section-subtitle text-xs">Notices</p>
          <h2 className="text-xl font-bold text-white flex items-center gap-2"><Bell size={20} style={{color:'#c9a227'}} /> Announcements</h2>
        </div>
        <button onClick={() => { setForm({title:'',content:'',targetAudience:'all',priority:'medium'}); setModal(true); }}
          className="btn-gold flex items-center gap-2 text-sm" style={{background:'linear-gradient(135deg,#c9a227,#ffca28)'}}>
          <Plus size={15} /> Post Announcement
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-10 h-10 border-2 border-gold-500/30 border-t-gold-400 rounded-full animate-spin" />
        </div>
      ) : announcements.length === 0 ? (
        <div className="card text-center py-16">
          <Bell size={40} className="mx-auto mb-3 text-white/15" />
          <p className="text-white/30">No announcements yet</p>
        </div>
      ) : (
        <div className="space-y-4">
          {announcements.map((a) => {
            const s = priorityStyle(a.priority);
            return (
              <div key={a._id} className="card transition-all duration-300"
                style={{ borderColor: s.border || 'rgba(255,255,255,0.1)' }}>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-4 flex-1 min-w-0">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 mt-0.5"
                      style={{ background: s.bg, border: `1px solid ${s.border}` }}>
                      <Bell size={18} style={{ color: s.dot }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-2">
                        <span className={s.badge}>{a.priority}</span>
                        <span className="badge-gold capitalize">{a.targetAudience}</span>
                      </div>
                      <h3 className="font-semibold text-white/90 mb-1">{a.title}</h3>
                      <p className="text-sm text-white/55 leading-relaxed">{a.content}</p>
                      <p className="text-xs text-white/25 mt-2">
                        By {a.author?.name} · {new Date(a.createdAt).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' })}
                      </p>
                    </div>
                  </div>
                  <button onClick={() => handleDelete(a._id)}
                    className="p-2 rounded-xl text-red-400/60 hover:text-red-400 transition-all shrink-0"
                    style={{ background:'rgba(239,68,68,0.07)' }}>
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            );
          })}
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
                <option value="all" className="bg-navy-800">All</option>
                <option value="students" className="bg-navy-800">Students Only</option>
                <option value="faculty" className="bg-navy-800">Faculty Only</option>
              </select>
            </div>
            <div>
              <label className="label">Priority</label>
              <select className="input" value={form.priority} onChange={e=>setForm({...form,priority:e.target.value})}>
                <option value="low" className="bg-navy-800">Low</option>
                <option value="medium" className="bg-navy-800">Medium</option>
                <option value="high" className="bg-navy-800">High</option>
              </select>
            </div>
          </div>
          <div className="flex gap-3 justify-end pt-2">
            <button type="button" onClick={() => setModal(false)} className="btn-ghost text-sm">Cancel</button>
            <button type="submit" className="btn-gold text-sm" style={{background:'linear-gradient(135deg,#c9a227,#ffca28)'}}>Post</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
