import { useEffect, useState } from 'react';
import api from '../../api/axios';
import { Award } from 'lucide-react';
import { usePdfDownload } from '../../hooks/usePdfDownload';
import DownloadButton from '../../components/shared/DownloadButton';

const gradeColor = (g) => {
  if (!g) return 'badge-blue';
  if (['A+','A'].includes(g)) return 'badge-green';
  if (g === 'F') return 'badge-red';
  if (g === 'B+' || g === 'B') return 'badge-gold';
  return 'badge-yellow';
};

export default function StudentResults() {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const { download, loading: dlLoading } = usePdfDownload();

  useEffect(() => {
    api.get('/exams/results/me').then(({ data }) => setResults(data)).finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center py-20">
      <div className="w-10 h-10 border-2 border-gold-500/30 border-t-gold-400 rounded-full animate-spin" />
    </div>
  );

  const avg = results.length ? (results.reduce((s,r) => s + r.marksObtained, 0) / results.length).toFixed(1) : 0;
  const aGrades = results.filter(r => ['A+','A'].includes(r.grade)).length;

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <p className="section-subtitle text-xs mb-1">Academic</p>
          <h2 className="text-xl font-bold text-white flex items-center gap-2"><Award size={20} style={{color:'#c9a227'}} /> Exam Results</h2>
        </div>
        <div className="flex gap-2">
          <DownloadButton label="Result Report" loading={dlLoading['results']}
            onClick={() => download('/reports/results/me', 'result-report.pdf', 'results')} />
          <DownloadButton label="Grade Card" loading={dlLoading['grade-card']}
            onClick={() => download('/reports/grade-card/me', 'grade-card.pdf', 'grade-card')} />
        </div>
      </div>

      {results.length > 0 && (
        <div className="grid grid-cols-3 gap-4">
          {[
            { label:'Exams Taken', value:results.length, color:'#c9a227' },
            { label:'Average Score', value:avg, color:'#4ade80' },
            { label:'A Grades', value:aGrades, color:'#60a5fa' },
          ].map((s,i) => (
            <div key={i} className="card text-center">
              <p className="text-3xl font-bold mb-1" style={{color:s.color}}>{s.value}</p>
              <p className="text-white/40 text-xs">{s.label}</p>
            </div>
          ))}
        </div>
      )}

      <div className="card p-0 overflow-hidden">
        <div className="px-5 py-4" style={{ borderBottom:'1px solid rgba(255,255,255,0.07)' }}>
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
              <tr style={{ borderBottom:'1px solid rgba(201,162,39,0.15)' }}>
                {['Course','Exam','Type','Marks','Grade'].map(h => (
                  <th key={h} className="text-left py-3.5 px-4 text-xs font-bold uppercase tracking-wider" style={{color:'rgba(201,162,39,0.65)'}}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {results.map((r) => {
                const pct = r.exam?.totalMarks ? Math.round((r.marksObtained/r.exam.totalMarks)*100) : 0;
                return (
                  <tr key={r._id} className="table-row" style={{borderBottom:'1px solid rgba(255,255,255,0.05)'}}>
                    <td className="py-3.5 px-4 font-medium text-white/85">{r.exam?.course?.name || '—'}</td>
                    <td className="py-3.5 px-4 text-white/60">{r.exam?.name}</td>
                    <td className="py-3.5 px-4"><span className="badge-blue capitalize">{r.exam?.examType}</span></td>
                    <td className="py-3.5 px-4">
                      <span className="font-semibold" style={{color: pct>=60?'#4ade80':'#f87171'}}>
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
