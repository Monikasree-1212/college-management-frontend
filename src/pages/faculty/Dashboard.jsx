import { useEffect, useState } from 'react';
import { BookOpen, Users, FileText, Bell, Calendar, TrendingUp } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import StatCard from '../../components/shared/StatCard';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass-dark px-3 py-2 text-xs">
      <p className="text-white/60 mb-1">{label}</p>
      {payload.map((p, i) => <p key={i} style={{ color: p.color }} className="font-semibold">{p.value}</p>)}
    </div>
  );
};

export default function FacultyDashboard() {
  const { user } = useAuth();
  const [profile, setProfile]         = useState(null);
  const [students, setStudents]       = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [exams, setExams]             = useState([]);

  useEffect(() => {
    Promise.all([
      api.get('/faculty/me'),
      api.get('/attendance/faculty-courses'),
      api.get('/announcements'),
      api.get('/exams'),
    ]).then(([p, fc, ann, ex]) => {
      setProfile(p.data);
      setStudents(fc.data);
      setAnnouncements(ann.data.slice(0, 4));
      setExams(ex.data);
    }).catch(console.error);
  }, []);

  const upcomingExams = exams.filter(e => new Date(e.date) > new Date()).slice(0, 3);
  const totalEnrolled = students.reduce((s, c) => s + (c.students?.length || 0), 0);
  const semData = [1,2,3,4,5,6,7,8].map(s => ({
    name: `S${s}`,
    count: students.flatMap(c => c.students || []).filter(st => st.semester === s).length,
  }));

  return (
    <div className="space-y-6 animate-fade-in">

      {/* Banner */}
      <div className="relative rounded-2xl overflow-hidden" style={{ minHeight: 130 }}>
        <div style={{
          backgroundImage: "url('https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=1200&q=80')",
          backgroundSize: 'cover', backgroundPosition: 'center',
          position: 'absolute', inset: 0,
        }} />
        <div className="absolute inset-0" style={{ background: 'linear-gradient(to right, rgba(4,7,31,0.95) 40%, rgba(4,7,31,0.55) 100%)' }} />
        <div className="relative z-10 px-6 py-6">
          <p className="section-subtitle text-xs mb-1">Faculty Portal</p>
          <h2 className="font-display text-2xl font-bold text-white">Welcome, {profile?.designation || 'Professor'} {user?.name?.split(' ').slice(-1)[0]}!</h2>
          <p className="text-white/50 text-sm mt-1">
            {profile?.employeeId && <span className="badge-blue mr-2">{profile.employeeId}</span>}
            {profile?.department?.name}
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="My Courses"     value={profile?.courses?.length || 0} icon={BookOpen}   color="blue"   />
        <StatCard title="Total Enrolled" value={totalEnrolled}                icon={Users}      color="green"  />
        <StatCard title="Upcoming Exams" value={upcomingExams.length}          icon={FileText}   color="orange" />
        <StatCard title="Announcements"  value={announcements.length}          icon={Bell}       color="purple" />
      </div>

      {/* Charts + Details */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

        {/* Semester dist */}
        <div className="lg:col-span-2 card">
          <p className="section-subtitle text-xs mb-1">Overview</p>
          <h3 className="text-white font-semibold mb-4">Students by Semester</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={semData} barSize={26}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
              <XAxis dataKey="name" tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="count" fill="url(#blueGrad)" radius={[6,6,0,0]} name="Students" />
              <defs>
                <linearGradient id="blueGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#5c6bc0" />
                  <stop offset="100%" stopColor="#1a237e" />
                </linearGradient>
              </defs>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* My Courses with student counts */}
        <div className="card">
          <p className="section-subtitle text-xs mb-1">Assigned</p>
          <h3 className="text-white font-semibold mb-4">My Courses</h3>
          {!students?.length ? (
            <p className="text-white/30 text-sm">No courses assigned</p>
          ) : (
            <div className="space-y-2.5">
              {students.map((c) => (
                <div key={c._id} className="p-3 rounded-xl transition-all duration-200"
                  style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}>
                  <p className="text-sm font-medium text-white/85">{c.name}</p>
                  <div className="flex items-center justify-between mt-1">
                    <p className="text-xs text-white/35">{c.code} · {c.department?.name}</p>
                    <div className="flex gap-1.5">
                      <span className="badge-gold text-xs">Sem {c.semester}</span>
                      <span className="badge-blue text-xs">{c.students?.length || 0} students</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Upcoming Exams + Announcements */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <div><p className="section-subtitle text-xs">Schedule</p><h3 className="text-white font-semibold mt-0.5">Upcoming Exams</h3></div>
            <Calendar size={16} style={{ color: '#c9a227' }} />
          </div>
          {upcomingExams.length === 0 ? (
            <p className="text-white/30 text-sm">No upcoming exams</p>
          ) : (
            <div className="space-y-3">
              {upcomingExams.map((e) => (
                <div key={e._id} className="flex items-center justify-between p-3 rounded-xl"
                  style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}>
                  <div>
                    <p className="text-sm font-medium text-white/85">{e.name}</p>
                    <p className="text-xs text-white/35">{e.course?.name}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-semibold" style={{ color: '#c9a227' }}>{new Date(e.date).toLocaleDateString()}</p>
                    <span className="badge-blue capitalize text-xs">{e.examType}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <div><p className="section-subtitle text-xs">Notices</p><h3 className="text-white font-semibold mt-0.5">Announcements</h3></div>
            <Bell size={16} style={{ color: '#c9a227' }} />
          </div>
          <div className="space-y-2.5">
            {announcements.map((a) => (
              <div key={a._id} className="flex items-start gap-3 p-3 rounded-xl"
                style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}>
                <div className="w-2 h-2 rounded-full mt-1.5 shrink-0"
                  style={{ background: a.priority === 'high' ? '#ef5350' : '#ffca28' }} />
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
