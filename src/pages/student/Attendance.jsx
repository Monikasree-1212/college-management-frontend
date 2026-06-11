import { useEffect, useState } from 'react';
import api from '../../api/axios';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, ReferenceLine } from 'recharts';
import { Calendar, AlertTriangle, CheckCircle } from 'lucide-react';
import { usePdfDownload } from '../../hooks/usePdfDownload';
import DownloadButton from '../../components/shared/DownloadButton';

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass-dark px-3 py-2 text-xs">
      <p className="text-white/60 mb-1">{label}</p>
      <p style={{ color: '#c9a227' }} className="font-semibold">{payload[0]?.value}%</p>
    </div>
  );
};

export default function StudentAttendance() {
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading]       = useState(true);
  const { download, loading: dlLoading } = usePdfDownload();

  useEffect(() => {
    api.get('/attendance/student').then(({ data }) => setAttendance(data)).finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center py-20">
      <div className="w-10 h-10 border-2 border-gold-500/30 border-t-gold-400 rounded-full animate-spin" />
    </div>
  );

  const chartData = attendance.map(a => ({ name: a.course?.code || a.course?.name, pct: parseFloat(a.percentage) }));

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <p className="section-subtitle text-xs mb-1">Academic</p>
          <h2 className="text-xl font-bold text-white flex items-center gap-2"><Calendar size={20} style={{color:'#c9a227'}} /> My Attendance</h2>
        </div>
        <DownloadButton label="Download Report" loading={dlLoading['attendance']}
          onClick={() => download('/reports/attendance/me', 'attendance-report.pdf', 'attendance')} />
      </div>

      {/* Chart */}
      <div className="card">
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-white font-semibold">Attendance by Course</h3>
          <span className="badge-yellow text-xs">75% Minimum Required</span>
        </div>
        {chartData.length > 0 ? (
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={chartData} barSize={32}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
              <XAxis dataKey="name" tick={{ fill:'rgba(255,255,255,0.4)', fontSize:11 }} axisLine={false} tickLine={false} />
              <YAxis domain={[0,100]} tick={{ fill:'rgba(255,255,255,0.4)', fontSize:11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <ReferenceLine y={75} stroke="rgba(239,68,68,0.6)" strokeDasharray="4 4" />
              <Bar dataKey="pct" radius={[6,6,0,0]} fill="url(#attBar)" />
              <defs>
                <linearGradient id="attBar" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#c9a227" />
                  <stop offset="100%" stopColor="#3949ab" />
                </linearGradient>
              </defs>
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex items-center justify-center h-48 text-white/25">No data available</div>
        )}
      </div>

      {/* Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {attendance.map((a, i) => {
          const pct = parseFloat(a.percentage);
          const ok  = pct >= 75;
          return (
            <div key={i} className="card group hover:scale-[1.02] transition-all duration-300"
              style={{ borderColor: ok ? 'rgba(74,222,128,0.2)' : 'rgba(239,68,68,0.25)' }}>
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h4 className="font-semibold text-white/90">{a.course?.name}</h4>
                  <p className="text-xs text-white/35 mt-0.5">{a.course?.code}</p>
                </div>
                <div className="flex items-center gap-1.5">
                  {ok
                    ? <CheckCircle size={14} className="text-green-400" />
                    : <AlertTriangle size={14} className="text-red-400" />
                  }
                  <span className="text-xl font-bold" style={{ color: ok ? '#4ade80' : '#f87171' }}>{pct}%</span>
                </div>
              </div>
              <div className="w-full h-2 rounded-full mb-3" style={{ background:'rgba(255,255,255,0.08)' }}>
                <div className="h-2 rounded-full transition-all duration-700"
                  style={{ width:`${pct}%`, background: ok ? 'linear-gradient(90deg,#4ade80,#22c55e)' : 'linear-gradient(90deg,#f87171,#ef4444)' }} />
              </div>
              <div className="flex items-center justify-between text-xs text-white/35">
                <span>{a.present} present / {a.total} total</span>
                {!ok && <span className="text-red-400 font-medium">⚠ Below 75%</span>}
              </div>
            </div>
          );
        })}
      </div>

      {attendance.length === 0 && (
        <div className="card text-center py-16">
          <Calendar size={40} className="mx-auto mb-3 text-white/15" />
          <p className="text-white/30">No attendance records found</p>
        </div>
      )}
    </div>
  );
}
