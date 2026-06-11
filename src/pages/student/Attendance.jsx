import { useEffect, useState } from 'react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid, ReferenceLine,
} from 'recharts';
import { Calendar, AlertTriangle, CheckCircle, Download, Loader2 } from 'lucide-react';

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass-dark px-3 py-2 text-xs">
      <p className="text-white/60 mb-1">{label}</p>
      <p style={{ color: '#c9a227' }} className="font-semibold">{payload[0]?.value}%</p>
    </div>
  );
};

function safePercent(present, total) {
  const p = Number(present) || 0;
  const t = Number(total)   || 0;
  return t > 0 ? Number(((p / t) * 100).toFixed(1)) : 0;
}

export default function StudentAttendance() {
  const { user }                    = useAuth();
  const [attendance, setAttendance] = useState([]);
  const [profile, setProfile]       = useState(null);
  const [loading, setLoading]       = useState(true);
  const [dlLoading, setDlLoading]   = useState(false);

  useEffect(() => {
    Promise.all([
      api.get('/attendance/student'),
      api.get('/students/me'),
    ])
      .then(([attRes, profRes]) => {
        const normalised = (Array.isArray(attRes.data) ? attRes.data : []).map(a => ({
          ...a,
          present:    Number(a.present)    || 0,
          total:      Number(a.total)      || 0,
          percentage: Number(a.percentage) || safePercent(a.present, a.total),
        }));
        console.log('Attendance Data:', normalised);
        setAttendance(normalised);
        setProfile(profRes.data);
      })
      .catch(() => toast.error('Failed to load attendance data'))
      .finally(() => setLoading(false));
  }, []);

  // Safe overall average — only count courses that have at least one session
  const validCourses = attendance.filter(a => (a.total || 0) > 0);
  const overallPct   = validCourses.length > 0
    ? Number((validCourses.reduce((s, a) => s + a.percentage, 0) / validCourses.length).toFixed(1))
    : 0;

  const chartData = attendance.map(a => ({
    name: a.course?.code || a.course?.name || 'N/A',
    pct:  a.percentage || 0,
  }));

  // ── PDF download ──────────────────────────────────────────────────────────
  const handleDownloadReport = async () => {
    if (!attendance.length) {
      toast.error('No attendance records available to download');
      return;
    }
    setDlLoading(true);
    try {
      const { default: jsPDF }    = await import('jspdf');
      const { default: autoTable } = await import('jspdf-autotable');

      const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
      const W   = doc.internal.pageSize.getWidth();

      // Header bar
      doc.setFillColor(10, 22, 40);
      doc.rect(0, 0, W, 38, 'F');

      doc.setFontSize(18);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(201, 162, 39);
      doc.text('EduManage University', W / 2, 14, { align: 'center' });

      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(200, 200, 200);
      doc.text('Student Attendance Report', W / 2, 22, { align: 'center' });

      doc.setFontSize(8);
      doc.setTextColor(150, 150, 150);
      doc.text(`Generated: ${new Date().toLocaleString()}`, W / 2, 30, { align: 'center' });

      // Student info box
      doc.setFillColor(245, 247, 250);
      doc.roundedRect(14, 44, W - 28, 28, 3, 3, 'F');

      const infoRows = [
        ['Student Name', user?.name   || '—',                  'Roll Number', profile?.rollNumber || '—'],
        ['Department',   profile?.department?.name || '—',     'Semester',    profile?.semester ? `Semester ${profile.semester}` : '—'],
      ];
      infoRows.forEach(([l1, v1, l2, v2], i) => {
        const y    = 52 + i * 10;
        const lX   = 20;
        const rX   = W / 2 + 6;
        doc.setFontSize(8.5);
        doc.setFont('helvetica', 'bold');   doc.setTextColor(120, 120, 120); doc.text(l1 + ':', lX, y);
        doc.setFont('helvetica', 'normal'); doc.setTextColor(30,  30,  30);  doc.text(v1,        lX + 30, y);
        doc.setFont('helvetica', 'bold');   doc.setTextColor(120, 120, 120); doc.text(l2 + ':', rX, y);
        doc.setFont('helvetica', 'normal'); doc.setTextColor(30,  30,  30);  doc.text(v2,        rX + 25, y);
      });

      // Overall summary strip
      doc.setFillColor(10, 22, 40);
      doc.roundedRect(14, 76, W - 28, 14, 2, 2, 'F');
      doc.setFontSize(9);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(201, 162, 39);
      doc.text(`Overall Attendance: ${overallPct}%`, W / 2, 85, { align: 'center' });

      // Attendance table
      const tableRows = attendance.map((a, i) => [
        i + 1,
        a.course?.name || '—',
        a.course?.code || '—',
        a.present,
        a.total,
        `${a.percentage}%`,
        a.percentage >= 75 ? 'Good' : a.total === 0 ? 'No Data' : 'Low',
      ]);

      autoTable(doc, {
        startY: 96,
        head: [['#', 'Course Name', 'Code', 'Present', 'Total', 'Percentage', 'Status']],
        body: tableRows,
        theme: 'grid',
        headStyles: {
          fillColor: [10, 22, 40],
          textColor: [201, 162, 39],
          fontStyle: 'bold',
          fontSize: 9,
        },
        bodyStyles: { fontSize: 8.5, textColor: [40, 40, 40] },
        alternateRowStyles: { fillColor: [248, 249, 252] },
        columnStyles: {
          0: { cellWidth: 8,  halign: 'center' },
          2: { cellWidth: 18, halign: 'center' },
          3: { cellWidth: 18, halign: 'center' },
          4: { cellWidth: 16, halign: 'center' },
          5: { cellWidth: 22, halign: 'center', fontStyle: 'bold' },
          6: { cellWidth: 20, halign: 'center' },
        },
        didDrawCell: (data) => {
          if (data.section === 'body' && data.column.index === 6) {
            const status = data.cell.raw;
            if (status === 'Good')    doc.setTextColor(34,  197, 94);
            else if (status === 'Low') doc.setTextColor(239, 68,  68);
            else                       doc.setTextColor(160, 160, 160);
          }
        },
      });

      // Footer note
      const footerY = doc.lastAutoTable.finalY + 10;
      doc.setFontSize(7.5);
      doc.setFont('helvetica', 'italic');
      doc.setTextColor(160, 160, 160);
      doc.text('* Minimum required attendance: 75% per course', 14, footerY);
      doc.text('* "Late" is counted as present in this report', 14, footerY + 5);

      // Page border
      doc.setDrawColor(201, 162, 39);
      doc.setLineWidth(0.4);
      doc.rect(8, 8, W - 16, doc.internal.pageSize.getHeight() - 16);

      const rollNo   = profile?.rollNumber || 'student';
      const fileName = `attendance-report-${rollNo}-${Date.now()}.pdf`;
      doc.save(fileName);
      toast.success('Attendance report downloaded!');
    } catch (err) {
      console.error('PDF generation error:', err);
      toast.error('Failed to generate report: ' + (err.message || 'Unknown error'));
    } finally {
      setDlLoading(false);
    }
  };

  // ── Render ────────────────────────────────────────────────────────────────
  if (loading) return (
    <div className="flex items-center justify-center py-20">
      <div className="w-10 h-10 border-2 border-gold-500/30 border-t-gold-400 rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="space-y-5 animate-fade-in">

      {/* Top bar */}
      <div className="flex items-center justify-between">
        <div>
          <p className="section-subtitle text-xs mb-1">Academic</p>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Calendar size={20} style={{ color: '#c9a227' }} /> My Attendance
          </h2>
        </div>

        <div className="flex items-center gap-3">
          {/* Overall badge — always shown, 0% when no data */}
          <div className="card !py-2 !px-4 text-center">
            <p className="text-xs text-white/40 mb-0.5">Overall</p>
            <p className="text-xl font-bold"
              style={{ color: overallPct >= 75 ? '#4ade80' : attendance.length === 0 ? '#9ca3af' : '#f87171' }}>
              {overallPct}%
            </p>
          </div>

          {/* Download button — always visible */}
          <button
            onClick={handleDownloadReport}
            disabled={dlLoading}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold
                       transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed
                       hover:brightness-110 active:scale-95"
            style={{ background: 'linear-gradient(135deg,#c9a227,#ffca28)', color: '#0a1628' }}
          >
            {dlLoading
              ? <Loader2 size={14} className="animate-spin" />
              : <Download size={14} />}
            {dlLoading ? 'Generating...' : 'Download Report'}
          </button>
        </div>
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
              <XAxis dataKey="name" tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis domain={[0, 100]} tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <ReferenceLine y={75} stroke="rgba(239,68,68,0.6)" strokeDasharray="4 4" />
              <Bar dataKey="pct" radius={[6, 6, 0, 0]} fill="url(#attBar)" />
              <defs>
                <linearGradient id="attBar" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#c9a227" />
                  <stop offset="100%" stopColor="#3949ab" />
                </linearGradient>
              </defs>
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex items-center justify-center h-48 text-white/25">
            No attendance records yet
          </div>
        )}
      </div>

      {/* Course cards */}
      {attendance.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {attendance.map((a, i) => {
            const pct = a.percentage || 0;
            const ok  = pct >= 75;
            return (
              <div key={i}
                className="card group hover:scale-[1.02] transition-all duration-300"
                style={{ borderColor: ok ? 'rgba(74,222,128,0.2)' : 'rgba(239,68,68,0.25)' }}>
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h4 className="font-semibold text-white/90">{a.course?.name || 'Unknown Course'}</h4>
                    <p className="text-xs text-white/35 mt-0.5">{a.course?.code || '—'}</p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {ok
                      ? <CheckCircle size={14} className="text-green-400" />
                      : <AlertTriangle size={14} className="text-red-400" />}
                    <span className="text-xl font-bold" style={{ color: ok ? '#4ade80' : '#f87171' }}>
                      {pct}%
                    </span>
                  </div>
                </div>
                <div className="w-full h-2 rounded-full mb-3" style={{ background: 'rgba(255,255,255,0.08)' }}>
                  <div className="h-2 rounded-full transition-all duration-700"
                    style={{
                      width: `${Math.min(pct, 100)}%`,
                      background: ok
                        ? 'linear-gradient(90deg,#4ade80,#22c55e)'
                        : 'linear-gradient(90deg,#f87171,#ef4444)',
                    }} />
                </div>
                <div className="flex items-center justify-between text-xs text-white/35">
                  <span>{a.present} present / {a.total} total</span>
                  {!ok && a.total > 0 && <span className="text-red-400 font-medium">⚠ Below 75%</span>}
                  {a.total === 0    && <span className="text-white/25">No records yet</span>}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="card text-center py-16">
          <Calendar size={40} className="mx-auto mb-3 text-white/15" />
          <p className="text-white/30">No attendance records found</p>
        </div>
      )}
    </div>
  );
}
