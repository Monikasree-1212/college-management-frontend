import { useEffect, useState } from 'react';
import {
  Users, UserCheck, BookOpen, DollarSign,
  Bell, Building, Award, TrendingUp,
  GraduationCap, Globe, Calendar, CheckCircle,
  Clock, AlertCircle, ChevronRight, BarChart2,
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
  AreaChart, Area, CartesianGrid, LineChart, Line,
} from 'recharts';
import StatCard from '../../components/shared/StatCard';
import api from '../../api/axios';

/* ── Palette ── */
const PIE_COLORS   = ['#10b981', '#c9a227', '#ef4444'];
const AXIS_STYLE   = { fill: 'rgba(255,255,255,0.38)', fontSize: 11 };
const GRID_STROKE  = 'rgba(255,255,255,0.055)';

/* ── Custom recharts tooltip ── */
function ChartTip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div
      style={{
        background:           'rgba(4,7,31,0.92)',
        backdropFilter:       'blur(20px)',
        border:               '1px solid rgba(201,162,39,0.25)',
        borderRadius:         '0.75rem',
        padding:              '10px 14px',
        boxShadow:            '0 8px 32px rgba(0,0,0,0.5)',
      }}
    >
      {label && (
        <p style={{ color: 'rgba(255,255,255,0.50)', fontSize: 10, marginBottom: 6, fontWeight: 600, letterSpacing: '0.05em', textTransform: 'uppercase' }}>
          {label}
        </p>
      )}
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color, fontSize: 12, fontWeight: 700 }}>
          {p.name}: {typeof p.value === 'number' && p.name?.toLowerCase().includes('fee') ? `₹${p.value.toLocaleString()}` : p.value}
        </p>
      ))}
    </div>
  );
}

/* ── Card section header ── */
function CardHeader({ subtitle, title, right }) {
  return (
    <div className="flex items-start justify-between mb-5">
      <div>
        <p style={{ fontSize: '0.65rem', fontWeight: 800, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#c9a227' }}>
          {subtitle}
        </p>
        <h3 className="text-white font-semibold text-sm mt-0.5">{title}</h3>
      </div>
      {right}
    </div>
  );
}

/* ── Quick action button ── */
function QuickAction({ icon: Icon, label, color }) {
  return (
    <button
      className="flex flex-col items-center gap-2 p-4 rounded-xl transition-all duration-200"
      style={{
        background: 'rgba(255,255,255,0.04)',
        border:     '1px solid rgba(255,255,255,0.08)',
      }}
      onMouseEnter={e => {
        e.currentTarget.style.background    = color.bg;
        e.currentTarget.style.borderColor   = color.border;
        e.currentTarget.style.transform     = 'translateY(-2px)';
      }}
      onMouseLeave={e => {
        e.currentTarget.style.background    = 'rgba(255,255,255,0.04)';
        e.currentTarget.style.borderColor   = 'rgba(255,255,255,0.08)';
        e.currentTarget.style.transform     = 'none';
      }}
    >
      <div
        className="w-9 h-9 rounded-xl flex items-center justify-center"
        style={{ background: color.icon }}
      >
        <Icon size={17} style={{ color: '#fff' }} />
      </div>
      <span className="text-xs font-medium" style={{ color: 'rgba(255,255,255,0.60)' }}>{label}</span>
    </button>
  );
}

/* ══════════════════════════════════════════════════════
   Main Dashboard
══════════════════════════════════════════════════════ */
export default function AdminDashboard() {

  const [stats, setStats]               = useState({ students: 0, faculty: 0, courses: 0, depts: 0 });
  const [feeStats, setFeeStats]         = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [semStats, setSemStats]         = useState([]);
  const [loading, setLoading]           = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [students, faculty, courses, depts, fees, anns, semData] = await Promise.all([
          api.get('/students').then(r => r.data),
          api.get('/faculty').then(r => r.data),
          api.get('/courses').then(r => r.data),
          api.get('/departments').then(r => r.data),
          api.get('/fees/stats').then(r => r.data),
          api.get('/announcements').then(r => r.data),
          api.get('/students/stats').then(r => r.data),
        ]);
        setStats({ students: students.length, faculty: faculty.length, courses: courses.length, depts: depts.length });
        setFeeStats(fees.map(f => ({
          name:  f._id.charAt(0).toUpperCase() + f._id.slice(1),
          value: f.total,
          count: f.count,
        })));
        setAnnouncements(anns.slice(0, 5));
        setSemStats((semData.bySemester || []).map(s => ({ name: `S${s._id}`, students: s.count })));
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    })();
  }, []);

  /* ── Static demo data ── */
  const trendData = [
    { month: 'Jan', enrolled: 980,  fees: 72 },
    { month: 'Feb', enrolled: 1050, fees: 81 },
    { month: 'Mar', enrolled: 1120, fees: 75 },
    { month: 'Apr', enrolled: 1200, fees: 90 },
    { month: 'May', enrolled: 1310, fees: 86 },
    { month: 'Jun', enrolled: 1450, fees: 95 },
  ];

  const attendanceData = [
    { dept: 'CS',  pct: 88 }, { dept: 'EC',  pct: 82 },
    { dept: 'ME',  pct: 79 }, { dept: 'DS',  pct: 91 },
    { dept: 'BT',  pct: 85 }, { dept: 'MBA', pct: 77 },
  ];

  const priorityBadge = (p) =>
    p === 'high' ? 'badge-red' : p === 'medium' ? 'badge-yellow' : 'badge-blue';

  const priorityIcon = (p) =>
    p === 'high'
      ? <AlertCircle size={13} style={{ color: '#fca5a5' }} />
      : p === 'medium'
        ? <Clock size={13} style={{ color: '#fde68a' }} />
        : <CheckCircle size={13} style={{ color: '#6ee7b7' }} />;

  const today = new Date().toLocaleDateString('en-IN', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  });

  /* ── Quick actions ── */
  const QUICK = [
    { icon: Users,     label: 'Add Student', color: { bg: 'rgba(16,185,129,0.12)',  border: 'rgba(16,185,129,0.35)',  icon: 'linear-gradient(135deg,#059669,#10b981)' } },
    { icon: UserCheck, label: 'Add Faculty',  color: { bg: 'rgba(59,130,246,0.12)',  border: 'rgba(59,130,246,0.35)',  icon: 'linear-gradient(135deg,#1d4ed8,#3b82f6)' } },
    { icon: BookOpen,  label: 'New Course',   color: { bg: 'rgba(168,85,247,0.12)', border: 'rgba(168,85,247,0.35)', icon: 'linear-gradient(135deg,#7c3aed,#a855f7)' } },
    { icon: Bell,      label: 'Announce',     color: { bg: 'rgba(201,162,39,0.12)', border: 'rgba(201,162,39,0.35)', icon: 'linear-gradient(135deg,#b8901f,#ffca28)' } },
  ];

  /* ───────────────────────────────────── JSX ── */
  return (
    <div className="space-y-5 animate-fade-in">

      {/* ══ HERO BANNER ══════════════════════════════════ */}
      <div
        className="relative rounded-2xl overflow-hidden"
        style={{ minHeight: 168 }}
      >
        {/* Campus image */}
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:    "url('https://images.unsplash.com/photo-1562774053-701939374585?w=1600&q=80')",
            backgroundSize:     'cover',
            backgroundPosition: 'center 38%',
          }}
        />

        {/* Layered overlays */}
        <div
          className="absolute inset-0"
          style={{ background: 'linear-gradient(105deg, rgba(4,7,31,0.97) 0%, rgba(8,14,59,0.88) 50%, rgba(4,7,31,0.72) 100%)' }}
        />
        <div
          className="absolute inset-0"
          style={{ background: 'linear-gradient(180deg, transparent 50%, rgba(4,7,31,0.60) 100%)' }}
        />

        {/* Gold top border */}
        <div
          className="absolute top-0 left-0 right-0"
          style={{ height: 2, background: 'linear-gradient(90deg, transparent, #c9a227, rgba(201,162,39,0.4), transparent)' }}
        />

        {/* Gold bottom border */}
        <div
          className="absolute bottom-0 left-0 right-0"
          style={{ height: 1, background: 'linear-gradient(90deg, transparent, rgba(201,162,39,0.5), transparent)' }}
        />

        {/* Content */}
        <div className="relative z-10 px-6 py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">

          {/* Left — university identity */}
          <div className="flex items-start gap-4">
            {/* Logo mark */}
            <div
              className="shrink-0 rounded-xl flex items-center justify-center mt-0.5"
              style={{
                width: 48, height: 48,
                background: 'linear-gradient(135deg,#b8901f,#ffca28)',
                boxShadow:  '0 0 22px rgba(201,162,39,0.55)',
              }}
            >
              <GraduationCap size={24} style={{ color: '#04071f' }} />
            </div>

            <div>
              {/* Eyebrow */}
              <div className="flex items-center gap-2 mb-1">
                <Globe size={11} style={{ color: '#c9a227' }} />
                <span
                  style={{
                    fontSize: '0.65rem', fontWeight: 800,
                    letterSpacing: '0.13em', textTransform: 'uppercase',
                    color: '#c9a227',
                  }}
                >
                  Admin Control Panel
                </span>
              </div>

              {/* University name */}
              <h2
                className="text-xl sm:text-2xl font-bold text-white leading-tight"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                Global Pathway University
              </h2>

              {/* Tagline */}
              <p className="text-sm mt-0.5" style={{ color: 'rgba(255,255,255,0.48)' }}>
                Excellence in Education, Research &amp; Innovation
              </p>

              {/* Pills row */}
              <div className="flex items-center flex-wrap gap-2 mt-3">
                {[
                  { label: 'NAAC A++',       color: '#c9a227' },
                  { label: 'NBA Accredited', color: '#60a5fa' },
                  { label: 'Est. 1999',      color: '#6ee7b7' },
                ].map(p => (
                  <span
                    key={p.label}
                    className="px-2.5 py-0.5 rounded-full text-xs font-semibold"
                    style={{
                      background: `${p.color}18`,
                      border:     `1px solid ${p.color}40`,
                      color:       p.color,
                    }}
                  >
                    {p.label}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Right — date + academic year */}
          <div className="hidden sm:flex flex-col items-end gap-2 shrink-0">
            <div
              className="text-right px-4 py-3 rounded-xl"
              style={{
                background: 'rgba(255,255,255,0.07)',
                border:     '1px solid rgba(255,255,255,0.12)',
                backdropFilter: 'blur(12px)',
              }}
            >
              <p className="text-xs font-semibold mb-0.5" style={{ color: 'rgba(201,162,39,0.75)' }}>
                Academic Year
              </p>
              <p className="text-base font-bold text-white leading-none">2024 – 2025</p>
              <p className="text-xs mt-1.5" style={{ color: 'rgba(255,255,255,0.38)' }}>{today}</p>
            </div>
          </div>
        </div>
      </div>

      {/* ══ STAT CARDS ══════════════════════════════════ */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Students"  value={loading ? '—' : stats.students} icon={Users}     color="blue"   trend="+12% this sem"  />
        <StatCard title="Total Faculty"   value={loading ? '—' : stats.faculty}  icon={UserCheck} color="green"  trend="+3 new joins"   />
        <StatCard title="Active Courses"  value={loading ? '—' : stats.courses}  icon={BookOpen}  color="purple" subtitle="This semester" />
        <StatCard title="Departments"     value={loading ? '—' : stats.depts}    icon={Building}  color="gold"   subtitle="All schools"   />
      </div>

      {/* ══ QUICK ACTIONS ═══════════════════════════════ */}
      <div className="card py-4">
        <p
          className="text-xs font-bold uppercase tracking-widest mb-3 px-1"
          style={{ color: 'rgba(255,255,255,0.35)' }}
        >
          Quick Actions
        </p>
        <div className="grid grid-cols-4 gap-3">
          {QUICK.map((q, i) => <QuickAction key={i} {...q} />)}
        </div>
      </div>

      {/* ══ CHARTS ROW 1 ════════════════════════════════ */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

        {/* Enrollment Bar Chart */}
        <div className="lg:col-span-2 card">
          <CardHeader
            subtitle="Enrollment"
            title="Students by Semester"
            right={<span className="badge-gold text-xs">Live</span>}
          />
          {semStats.length === 0 ? (
            <div className="flex items-center justify-center h-52 text-sm" style={{ color: 'rgba(255,255,255,0.22)' }}>
              No semester data yet
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={semStats} barSize={30}>
                <defs>
                  <linearGradient id="barGold" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%"   stopColor="#ffca28" />
                    <stop offset="100%" stopColor="#c9a227" />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={GRID_STROKE} />
                <XAxis dataKey="name" tick={AXIS_STYLE} axisLine={false} tickLine={false} />
                <YAxis tick={AXIS_STYLE} axisLine={false} tickLine={false} />
                <Tooltip content={<ChartTip />} />
                <Bar dataKey="students" fill="url(#barGold)" radius={[6, 6, 0, 0]} name="Students" />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Fee Status Donut */}
        <div className="card">
          <CardHeader subtitle="Financial" title="Fee Collection" />
          {feeStats.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-52 gap-2" style={{ color: 'rgba(255,255,255,0.22)' }}>
              <DollarSign size={28} style={{ opacity: 0.3 }} />
              <p className="text-sm">No fee data yet</p>
            </div>
          ) : (
            <>
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie
                    data={feeStats}
                    dataKey="value"
                    nameKey="name"
                    cx="50%" cy="50%"
                    outerRadius={68} innerRadius={38}
                    paddingAngle={3}
                    strokeWidth={0}
                  >
                    {feeStats.map((_, i) => (
                      <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip content={<ChartTip />} />
                  <Legend
                    iconType="circle"
                    iconSize={7}
                    formatter={v => (
                      <span style={{ color: 'rgba(255,255,255,0.55)', fontSize: 11 }}>{v}</span>
                    )}
                  />
                </PieChart>
              </ResponsiveContainer>

              {/* Fee breakdown list */}
              <div className="space-y-2 mt-2">
                {feeStats.map((f, i) => (
                  <div key={i} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full" style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} />
                      <span style={{ color: 'rgba(255,255,255,0.55)' }}>{f.name}</span>
                    </div>
                    <span className="font-semibold text-white">₹{f.value?.toLocaleString()}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* ══ CHARTS ROW 2 ════════════════════════════════ */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

        {/* Enrollment Trend Area Chart */}
        <div className="card">
          <CardHeader subtitle="Growth" title="Monthly Enrollment Trend" />
          <ResponsiveContainer width="100%" height={190}>
            <AreaChart data={trendData}>
              <defs>
                <linearGradient id="areaGold" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#c9a227" stopOpacity={0.28} />
                  <stop offset="95%" stopColor="#c9a227" stopOpacity={0}    />
                </linearGradient>
                <linearGradient id="areaBlue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#6366f1" stopOpacity={0.22} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0}    />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={GRID_STROKE} />
              <XAxis dataKey="month" tick={AXIS_STYLE} axisLine={false} tickLine={false} />
              <YAxis tick={AXIS_STYLE} axisLine={false} tickLine={false} />
              <Tooltip content={<ChartTip />} />
              <Area
                type="monotone"
                dataKey="enrolled"
                stroke="#c9a227"
                strokeWidth={2}
                fill="url(#areaGold)"
                name="Enrolled"
                dot={{ r: 3, fill: '#c9a227', strokeWidth: 0 }}
                activeDot={{ r: 5, fill: '#ffca28' }}
              />
              <Area
                type="monotone"
                dataKey="fees"
                stroke="#6366f1"
                strokeWidth={2}
                fill="url(#areaBlue)"
                name="Fee %"
                dot={{ r: 3, fill: '#6366f1', strokeWidth: 0 }}
                activeDot={{ r: 5, fill: '#818cf8' }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Department Attendance Line Chart */}
        <div className="card">
          <CardHeader subtitle="Attendance" title="Dept-wise Attendance %" />
          <ResponsiveContainer width="100%" height={190}>
            <LineChart data={attendanceData}>
              <defs>
                <linearGradient id="lineGreen" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%"   stopColor="#10b981" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="#10b981" stopOpacity={0}   />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={GRID_STROKE} />
              <XAxis dataKey="dept" tick={AXIS_STYLE} axisLine={false} tickLine={false} />
              <YAxis domain={[60, 100]} tick={AXIS_STYLE} axisLine={false} tickLine={false} />
              <Tooltip content={<ChartTip />} />
              <Line
                type="monotone"
                dataKey="pct"
                stroke="#10b981"
                strokeWidth={2.5}
                name="Attendance %"
                dot={{ r: 4, fill: '#10b981', strokeWidth: 0 }}
                activeDot={{ r: 6, fill: '#34d399' }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* ══ BOTTOM ROW — Announcements + Activity ═══════ */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">

        {/* Announcements — 3 cols */}
        <div className="lg:col-span-3 card">
          <CardHeader
            subtitle="Notices"
            title="Recent Announcements"
            right={
              <button
                className="flex items-center gap-1 text-xs font-semibold transition-colors"
                style={{ color: '#c9a227' }}
                onMouseEnter={e => e.currentTarget.style.color = '#ffd54f'}
                onMouseLeave={e => e.currentTarget.style.color = '#c9a227'}
              >
                View All <ChevronRight size={12} />
              </button>
            }
          />
          {announcements.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 gap-2">
              <Bell size={28} style={{ color: 'rgba(255,255,255,0.12)' }} />
              <p className="text-sm" style={{ color: 'rgba(255,255,255,0.25)' }}>No announcements yet</p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {announcements.map((a, i) => (
                <div
                  key={a._id || i}
                  className="flex items-start gap-3 p-3 rounded-xl transition-all duration-200"
                  style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}
                  onMouseEnter={e => e.currentTarget.style.borderColor = 'rgba(201,162,39,0.25)'}
                  onMouseLeave={e => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.07)'}
                >
                  <div className="shrink-0 mt-0.5">{priorityIcon(a.priority)}</div>
                  <div className="flex-1 min-w-0">
                    <p
                      className="text-sm font-medium truncate"
                      style={{ color: 'rgba(255,255,255,0.85)' }}
                    >
                      {a.title}
                    </p>
                    <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                      <span className={priorityBadge(a.priority)}>{a.priority}</span>
                      <span
                        className="text-xs capitalize"
                        style={{ color: 'rgba(255,255,255,0.30)' }}
                      >
                        {a.targetAudience} · {new Date(a.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* System activity — 2 cols */}
        <div className="lg:col-span-2 card">
          <CardHeader subtitle="System" title="Activity Log" />
          <div className="space-y-3">
            {[
              { icon: Users,     color: '#10b981', text: 'New student registered',        time: '2 min ago' },
              { icon: Award,     color: '#c9a227', text: 'Exam results published — CS301', time: '18 min ago' },
              { icon: DollarSign,color: '#6366f1', text: 'Fee payment received',           time: '45 min ago' },
              { icon: BookOpen,  color: '#f59e0b', text: 'New course created — DS501',     time: '1 hr ago' },
              { icon: Bell,      color: '#ef4444', text: 'Urgent notice posted',           time: '2 hr ago' },
            ].map((a, i) => (
              <div key={i} className="flex items-center gap-3">
                <div
                  className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
                  style={{ background: `${a.color}20`, border: `1px solid ${a.color}35` }}
                >
                  <a.icon size={13} style={{ color: a.color }} />
                </div>
                <div className="flex-1 min-w-0">
                  <p
                    className="text-xs font-medium truncate"
                    style={{ color: 'rgba(255,255,255,0.75)' }}
                  >
                    {a.text}
                  </p>
                </div>
                <span
                  className="text-xs shrink-0"
                  style={{ color: 'rgba(255,255,255,0.28)' }}
                >
                  {a.time}
                </span>
              </div>
            ))}
          </div>

          {/* Divider */}
          <div
            className="my-4"
            style={{ height: 1, background: 'rgba(255,255,255,0.06)' }}
          />

          {/* System health */}
          <p
            className="text-xs font-bold uppercase tracking-wider mb-3"
            style={{ color: 'rgba(255,255,255,0.30)' }}
          >
            System Health
          </p>
          {[
            { label: 'Server',   pct: 98, color: '#10b981' },
            { label: 'Database', pct: 94, color: '#c9a227' },
            { label: 'Storage',  pct: 67, color: '#6366f1' },
          ].map((s, i) => (
            <div key={i} className="mb-2.5">
              <div className="flex justify-between text-xs mb-1">
                <span style={{ color: 'rgba(255,255,255,0.45)' }}>{s.label}</span>
                <span style={{ color: s.color, fontWeight: 600 }}>{s.pct}%</span>
              </div>
              <div
                className="w-full rounded-full"
                style={{ height: 4, background: 'rgba(255,255,255,0.07)' }}
              >
                <div
                  className="rounded-full transition-all duration-700"
                  style={{ width: `${s.pct}%`, height: 4, background: s.color, opacity: 0.85 }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
