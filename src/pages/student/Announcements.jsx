import { useEffect, useState } from 'react';
import api from '../../api/axios';
import { Bell } from 'lucide-react';

export default function StudentAnnouncements() {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    api.get('/announcements').then(({ data }) => setAnnouncements(data)).finally(() => setLoading(false));
  }, []);
  if (loading) return <div className="flex items-center justify-center py-20"><div className="w-10 h-10 border-2 border-gold-500/30 border-t-gold-400 rounded-full animate-spin" /></div>;
  const pColor = (p) => p==='high'?{bg:'rgba(239,68,68,0.12)',border:'rgba(239,68,68,0.25)',dot:'#ef4444'}:p==='medium'?{bg:'rgba(255,202,40,0.08)',border:'rgba(255,202,40,0.2)',dot:'#ffca28'}:{bg:'rgba(59,130,246,0.08)',border:'rgba(59,130,246,0.2)',dot:'#3b82f6'};
  return (
    <div className="space-y-4 animate-fade-in">
      <div><p className="section-subtitle text-xs mb-1">Notices</p><h2 className="text-xl font-bold text-white flex items-center gap-2"><Bell size={20} style={{color:'#c9a227'}} /> Announcements</h2></div>
      {announcements.length === 0 ? (
        <div className="card text-center py-16"><Bell size={40} className="mx-auto mb-3 text-white/15" /><p className="text-white/30">No announcements</p></div>
      ) : (
        announcements.map((a) => {
          const s = pColor(a.priority);
          return (
            <div key={a._id} className="card" style={{ borderColor:s.border, background:s.bg }}>
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{background:'rgba(255,255,255,0.05)',border:`1px solid ${s.border}`}}>
                  <Bell size={18} style={{color:s.dot}} />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className={a.priority==='high'?'badge-red':a.priority==='medium'?'badge-yellow':'badge-blue'}>{a.priority}</span>
                    <span className="badge-gold capitalize">{a.targetAudience}</span>
                  </div>
                  <h3 className="font-semibold text-white/90 mb-1">{a.title}</h3>
                  <p className="text-sm text-white/55">{a.content}</p>
                  <p className="text-xs text-white/25 mt-2">By {a.author?.name} · {new Date(a.createdAt).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'})}</p>
                </div>
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}
