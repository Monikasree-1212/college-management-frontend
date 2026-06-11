import { useEffect, useState } from 'react';
import { Award, Download, Loader2 } from 'lucide-react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const gradeColor = (g) => {
  if (!g) return 'badge-blue';
  if (['A+', 'A'].includes(g)) return 'badge-green';
  if (g === 'F') return 'badge-red';
  if (g === 'B+' || g === 'B') return 'badge-gold';
  return 'badge-yellow';
};

export default function StudentResults() {
  const [results, setResults] = useState([]);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [dlLoading, setDlLoading] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    Promise.all([
      api.get('/exams/results/me'),
      api.get('/students/me'),
    ])
      .then(([r, p]) => { setResults(r.data); setProfile(p.data); })
      .catch(() => toast.error('Failed to load results'))
      .finally(() => setLoading(false));
  }, []);

  const downloadGradeCard = async () => {
    if (!results.length) return toast.error('No results available to generate Grade Card');
    setDlLoading(true);
    try {
      const { default: jsPDF } = await import('jspdf');
      const { default: autoTable } = await import('jspdf-autotable');

      const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
      const W = doc.internal.pageSize.getWidth();

      // ── Header bar ──────────────────────────────────────────────
      doc.setFillColor(10, 22, 40);
      doc.rect(0, 0, W, 38, 'F');

      doc.setFontSize(18);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(201, 162, 39);
      doc.text('EduManage University', W / 2, 14, { align: 'center' });

      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(200, 200, 200);
      doc.text('Official Grade Card', W / 2, 22, { align: 'center' });

      doc.setFontSize(8);
      doc.setTextColor(150, 150, 150);
      doc.text(`Generated: ${new Date().toLocaleString()}`, W / 2, 30, { align: 'center' });

      // ── Student info box ────────────────────────────────────────
      doc.setFillColor(245, 247, 250);
      doc.roundedRect(14, 44, W - 28, 36, 3, 3, 'F');

      const dept = profile?.department?.name || '—';
      const roll = profile?.rollNumber || '—';
      const sem  = profile?.semester ? `Semester ${profile.semester}` : '—';
      const name = user?.name || '—';

      doc.setFontSize(9);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(80, 80, 80);

      const leftX = 20, rightX = W / 2 + 6;
      const rows = [
        ['Student Name', name,     'Roll Number', roll],
        ['Department',   dept,     'Semester',    sem],
        ['Email',        user?.email || '—', 'Total Exams', String(results.length)],
      ];

      rows.forEach(([l1, v1, l2, v2], i) => {
        const y = 52 + i * 10;
        doc.setFont('helvetica', 'bold');  doc.setTextColor(120, 120, 120); doc.text(l1 + ':', leftX, y);
        doc.setFont('helvetica', 'normal'); doc.setTextColor(30, 30, 30);   doc.text(v1, leftX + 28, y);
        doc.setFont('helvetica', 'bold');  doc.setTextColor(120, 120, 120); doc.text(l2 + ':', rightX, y);
        doc.setFont('helvetica', 'normal'); doc.setTextColor(30, 30, 30);   doc.text(v2, rightX + 28, y);
      });

      // ── Results table ───────────────────────────────────────────
      const tableData = results.map((r, i) => {
        const pct = r.exam?.totalMarks
          ? Math.round((r.marksObtained / r.exam.totalMarks) * 100)
          : 0;
        return [
          i + 1,
          r.exam?.course?.name || '—',
          r.exam?.name || '—',
          r.exam?.examType ? r.exam.examType.charAt(0).toUpperCase() + r.exam.examType.slice(1) : '—',
          `${r.marksObtained} / ${r.exam?.totalMarks || '—'}`,
          `${pct}%`,
          r.grade || '—',
        ];
      });

      autoTable(doc, {
        startY: 86,
        head: [['#', 'Course', 'Exam', 'Type', 'Marks', 'Percentage', 'Grade']],
        body: tableData,
        theme: 'grid',
        headStyles: { fillColor: [10, 22, 40], textColor: [201, 162, 39], fontStyle: 'bold', fontSize: 9 },
        bodyStyles: { fontSize: 8.5, textColor: [40, 40, 40] },
        alternateRowStyles: { fillColor: [248, 249, 252] },
        columnStyles: {
          0: { cellWidth: 8,  halign: 'center' },
          3: { cellWidth: 22, halign: 'center' },
          4: { cellWidth: 24, halign: 'center' },
          5: { cellWidth: 22, halign: 'center' },
          6: { cellWidth: 16, halign: 'center', fontStyle: 'bold' },
        },
        didDrawCell: (data) => {
          if (data.section === 'body' && data.column.index === 6) {
            const grade = data.cell.raw;
            if (['A+', 'A'].includes(grade)) doc.setTextColor(34, 197, 94);
            else if (grade === 'F')           doc.setTextColor(239, 68, 68);
            else                              doc.setTextColor(234, 179, 8);
          }
        },
      });

      // ── Summary footer ───────────────────────────────────────────
      const finalY = doc.lastAutoTable.finalY + 8;
      const avg = results.length
        ? (results.reduce((s, r) => s + r.marksObtained, 0) / results.length).toFixed(1)
        : 0;
      const aGrades = results.filter((r) => ['A+', 'A'].includes(r.grade)).length;
      const passed  = results.filter((r) => r.grade !== 'F').length;

      doc.setFillColor(10, 22, 40);
      doc.roundedRect(14, finalY, W - 28, 22, 3, 3, 'F');

      const stats = [
        { label: 'Average Score', value: avg },
        { label: 'A Grades',      value: aGrades },
        { label: 'Passed',        value: `${passed}/${results.length}` },
      ];
      stats.forEach((s, i) => {
        const x = 28 + i * ((W - 28) / 3);
        doc.setFontSize(13);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(201, 162, 39);
        doc.text(String(s.value), x, finalY + 11, { align: 'center' });
        doc.setFontSize(7.5);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(180, 180, 180);
        doc.text(s.label, x, finalY + 18, { align: 'center' });
      });

      // ── Page border ──────────────────────────────────────────────
      doc.setDrawColor(201, 162, 39);
      doc.setLineWidth(0.4);
      doc.rect(8, 8, W - 16, doc.internal.pageSize.getHeight() - 16);

      doc.save(`grade-card-${roll}-${Date.now()}.pdf`);
      toast.success('Grade Card downloaded!');
    } catch (err) {
      console.error('PDF generation error:', err);
      toast.error('Failed to generate Grade Card: ' + (err.message || 'Unknown error'));
    } finally {
      setDlLoading(false);
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center py-20">
      <div className="w-10 h-10 border-2 border-gold-500/30 border-t-gold-400 rounded-full animate-spin" />
    </div>
  );

  const avg     = results.length ? (results.reduce((s, r) => s + r.marksObtained, 0) / results.length).toFixed(1) : 0;
  const aGrades = results.filter((r) => ['A+', 'A'].includes(r.grade)).length;

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <p className="section-subtitle text-xs mb-1">Academic</p>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Award size={20} style={{ color: '#c9a227' }} /> Exam Results
          </h2>
        </div>
        <button
          onClick={downloadGradeCard}
          disabled={dlLoading}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed"
          style={{ background: 'linear-gradient(135deg,#c9a227,#ffca28)', color: '#0a1628' }}
        >
          {dlLoading ? <Loader2 size={14} className="animate-spin" /> : <Download size={14} />}
          {dlLoading ? 'Generating...' : 'Grade Card'}
        </button>
      </div>

      {results.length > 0 && (
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: 'Exams Taken',   value: results.length, color: '#c9a227' },
            { label: 'Average Score', value: avg,            color: '#4ade80' },
            { label: 'A Grades',      value: aGrades,        color: '#60a5fa' },
          ].map((s, i) => (
            <div key={i} className="card text-center">
              <p className="text-3xl font-bold mb-1" style={{ color: s.color }}>{s.value}</p>
              <p className="text-white/40 text-xs">{s.label}</p>
            </div>
          ))}
        </div>
      )}

      <div className="card p-0 overflow-hidden">
        <div className="px-5 py-4" style={{ borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
          <h3 className="text-white font-semibold">Result Details</h3>
        </div>
        {results.length === 0 ? (
          <div className="text-center py-16">
            <Award size={40} className="mx-auto mb-3 text-white/15" />
            <p className="text-white/30">No results available</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(201,162,39,0.15)' }}>
                {['Course', 'Exam', 'Type', 'Marks', 'Grade'].map((h) => (
                  <th key={h} className="text-left py-3.5 px-4 text-xs font-bold uppercase tracking-wider"
                    style={{ color: 'rgba(201,162,39,0.65)' }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {results.map((r) => {
                const pct = r.exam?.totalMarks ? Math.round((r.marksObtained / r.exam.totalMarks) * 100) : 0;
                return (
                  <tr key={r._id} className="table-row" style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                    <td className="py-3.5 px-4 font-medium text-white/85">{r.exam?.course?.name || '—'}</td>
                    <td className="py-3.5 px-4 text-white/60">{r.exam?.name}</td>
                    <td className="py-3.5 px-4"><span className="badge-blue capitalize">{r.exam?.examType}</span></td>
                    <td className="py-3.5 px-4">
                      <span className="font-semibold" style={{ color: pct >= 60 ? '#4ade80' : '#f87171' }}>
                        {r.marksObtained}/{r.exam?.totalMarks}
                      </span>
                      <span className="text-white/30 text-xs ml-1">({pct}%)</span>
                    </td>
                    <td className="py-3.5 px-4"><span className={gradeColor(r.grade)}>{r.grade}</span></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
