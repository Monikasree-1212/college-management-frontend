import { useEffect, useState } from 'react';
import { BookOpen, Calendar, DollarSign, Award, Bell, FileText } from 'lucide-react';
import { usePdfDownload } from '../../hooks/usePdfDownload';
import DownloadButton from '../../components/shared/DownloadButton';
import { RadialBarChart, RadialBar, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import StatCard from '../../components/shared/StatCard';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass-dark px-3 py-2 text-xs">
      <p className="text-white/60 mb-1">{label}</p>
      {payload.map((p, i) => <p key={i} style={{ color: p.color }} className="font-semibold">{p.value}%</p>)}
    </div>
  );
};

export default function StudentDashboard() {
  const { user } = useAuth();
  const { download, loading } = usePdfDownload();
  const [profile, setProfile]         = useState(null);
  const [attendance, setAttendance]   = useState([]);
  const [fees, setFees]               = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [results, setResults]         = useState([]);

  useEffect(() => {
    Promise.all([
      api.get('/students/me'),
      api.get('/attendance/student'),
      api.get('/fees/me'),
      api.get('/announcements'),
      api.get('/exams/results/me'),
    ]).then(([p, att, f, ann, res]) => {
      setProfile(p.data);
      // Normalise attendance so percentage is always a valid number
      const normalised = (Array.isArray(att.data) ? att.data : []).map(a => ({
        ...a,
        present:    Number(a.present)    || 0,
        total:      Number(a.total)      || 0,
        percentage: Number(a.percentage) > 0
          ? Number(a.percentage)
          : (Number(a.total) > 0 ? Number(((Number(a.present) / Number(a.total)) * 100).toFixed(1)) : 0),
      }));
      console.log('Attendance Data:', normalised);
      setAttendance(normalised);
      setFees(f.data);
      setAnnouncements(ann.data.slice(0, 4));
      setResults(res.data);
    }).catch(console.error);
  }, []);

  const validCourses = attendance.filter(a => (a.total || 0) > 0);
  const avgAtt = validCourses.length > 0
    ? Number((validCourses.reduce((s, a) => s + a.percentage, 0) / validCourses.length).toFixed(1))
    : 0;
  const pendingFees = fees.filter(f => f.status !== 'paid').length;
  const radialData = [{ name: 'Attendance', value: avgAtt || 0, fill: avgAtt >= 75 ? '#4ade80' : '#f87171' }];
  const attChartData = attendance.map(a => ({ name: a.course?.code || 'N/A', pct: a.percentage || 0 }));

  return (
    <div className="space-y-6 animate-fade-in">

      {/* Welcome Banner */}
      <div className="relative rounded-2xl overflow-hidden" style={{ minHeight: 130 }}>
        <div style={{
          backgroundImage: "url('https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=1200&q=80')",
          backgroundSize: 'cover', backgroundPosition: 'center',
          position: 'absolute', inset: 0,
        }} />
        <div className="absolute inset-0" style={{ background: 'linear-gradient(to right, rgba(4,7,31,0.95) 40%, rgba(4,7,31,0.55) 100%)' }} />
        <div className="relative z-10 px-6 py-6">
          <p className="section-subtitle text-xs mb-1">Student Portal</p>
          <h2 className="font-display text-2xl font-bold text-white">Welcome back, {user?.name?.split(' ')[0]}! 👋</h2>
          <p className="text-white/50 text-sm mt-1">
            {profile?.rollNumber && <span className="badge-gold mr-2">{profile.rollNumber}</span>}
            Semester {profile?.semester} · {profile?.department?.name}
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Enrolled Courses" value={profile?.courses?.length || 0} icon={BookOpen}  color="blue"   />
        <StatCard title="Avg Attendance"   value={`${avgAtt}%`}                  icon={Calendar}  color={avgAtt >= 75 ? 'green' : 'red'} trend={avgAtt >= 75 ? 'On track ✓' : '⚠ Below 75%'} />
        <StatCard title="Pending Fees"     value={pendingFees}                   icon={DollarSign} color="orange" />
        <StatCard title="Exams Appeared"   value={results.length}                icon={Award}     color="purple" />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

        {/* Radial Attendance */}
        <div className="card flex flex-col items-center justify-center">
          <p className="section-subtitle text-xs mb-1">Attendance</p>
          <h3 className="text-white font-semibold mb-4">Overall %</h3>
          <ResponsiveContainer width="100%" height={180}>
            <RadialBarChart cx="50%" cy="50%" innerRadius="55%" outerRadius="85%" data={radialData} startAngle={180} endAngle={0}>
              <RadialBar dataKey="value" cornerRadius={8} background={{ fill: 'rgba(255,255,255,0.05)' }} />
            </RadialBarChart>
          </ResponsiveContainer>
          <p className="text-4xl font-bold text-white -mt-6">{avgAtt}<span className="text-lg text-white/40">%</span></p>
          <p className={`text-xs font-semibold mt-1 ${avgAtt >= 75 ? 'text-green-400' : 'text-red-400'}`}>
            {avgAtt >= 75 ? '✓ Good Standing' : '⚠ Needs Attention'}
          </p>
        </div>

        {/* Bar chart per course */}
        <div className="lg:col-span-2 card">
          <p className="section-subtitle text-xs mb-1">Course-wise</p>
          <h3 className="text-white font-semibold mb-4">Attendance Breakdown</h3>
          {attChartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={attChartData} barSize={28}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="name" tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="pct" radius={[6, 6, 0, 0]}
                  fill="url(#attGrad)" />
                <defs>
                  <linearGradient id="attGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#c9a227" />
                    <stop offset="100%" stopColor="#3949ab" />
                  </linearGradient>
                </defs>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-44 text-white/25 text-sm">No attendance data</div>
          )}
        </div>
      </div>

      {/* Download Reports */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="section-subtitle text-xs">Documents</p>
            <h3 className="text-white font-semibold mt-0.5">Download Reports</h3>
          </div>
          <FileText size={16} style={{ color: '#c9a227' }} />
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <DownloadButton label="Attendance"  loading={loading['attendance']}
            onClick={() => download('/reports/attendance/me', `attendance-${profile?.rollNumber}.pdf`, 'attendance')} />
          <DownloadButton label="Results"     loading={loading['results']}
            onClick={() => download('/reports/results/me', `results-${profile?.rollNumber}.pdf`, 'results')} />
          <DownloadButton label="Grade Card"  loading={loading['grade-card']}
            onClick={() => download('/reports/grade-card/me', `grade-card-${profile?.rollNumber}.pdf`, 'grade-card')} />
          <DownloadButton label="Fee Receipt" loading={loading['fee-receipt']}
            onClick={() => download('/reports/fee-receipt/me', `fee-receipt-${profile?.rollNumber}.pdf`, 'fee-receipt')} />
          <DownloadButton label="ID Card"     loading={loading['id-card']}
            onClick={() => download('/reports/id-card/me', `id-card-${profile?.rollNumber}.pdf`, 'id-card')} />
          <DownloadButton label="Bonafide"    loading={loading['bonafide']}
            onClick={() => download('/reports/bonafide/me', `bonafide-${profile?.rollNumber}.pdf`, 'bonafide')} />
        </div>
      </div>

      {/* My Courses */}
      {profile?.courses?.length > 0 && (
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="section-subtitle text-xs">Enrolled</p>
              <h3 className="text-white font-semibold mt-0.5">My Courses</h3>
            </div>
            <BookOpen size={16} style={{ color: '#c9a227' }} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {profile.courses.map((c) => (
              <div key={c._id} className="p-4 rounded-xl"
                style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}>
                <p className="font-semibold text-white/90 text-sm mb-1">{c.name}</p>
                <p className="text-xs font-mono mb-2" style={{ color: '#c9a227' }}>{c.code}</p>
                <div className="flex items-center justify-between text-xs text-white/35">
                  <span>Sem {c.semester}</span>
                  <span>{c.credits} credits</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

        {/* Recent Results */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="section-subtitle text-xs">Academic</p>
              <h3 className="text-white font-semibold mt-0.5">Recent Results</h3>
            </div>
            <Award size={16} style={{ color: '#c9a227' }} />
          </div>
          {results.length === 0 ? (
            <p className="text-white/30 text-sm">No results yet</p>
          ) : (
            <div className="space-y-2.5">
              {results.slice(0, 4).map((r) => {
                const pct = r.exam?.totalMarks ? Math.round((r.marksObtained / r.exam.totalMarks) * 100) : 0;
                return (
                  <div key={r._id} className="flex items-center justify-between p-3 rounded-xl"
                    style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}>
                    <div>
                      <p className="text-sm font-medium text-white/85">{r.exam?.course?.name || r.exam?.name}</p>
                      <p className="text-xs text-white/35">{r.exam?.examType}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold" style={{ color: pct >= 60 ? '#4ade80' : '#f87171' }}>{r.marksObtained}/{r.exam?.totalMarks}</p>
                      <p className="text-xs" style={{ color: '#c9a227' }}>{r.grade}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Announcements */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="section-subtitle text-xs">Notices</p>
              <h3 className="text-white font-semibold mt-0.5">Announcements</h3>
            </div>
            <Bell size={16} style={{ color: '#c9a227' }} />
          </div>
          <div className="space-y-2.5">
            {announcements.map((a) => (
              <div key={a._id} className="flex items-start gap-3 p-3 rounded-xl"
                style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}>
                <div className="w-2 h-2 rounded-full mt-1.5 shrink-0"
                  style={{ background: a.priority === 'high' ? '#ef5350' : a.priority === 'medium' ? '#ffca28' : '#5c6bc0' }} />
                <div>
                  <p className="text-sm font-medium text-white/80">{a.title}</p>
                  <p className="text-xs text-white/30 mt-0.5">{new Date(a.createdAt).toLocaleDateString()}</p>
                </div>
              </div>
            ))}
            {announcements.length === 0 && <p className="text-white/30 text-sm">No announcements</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
