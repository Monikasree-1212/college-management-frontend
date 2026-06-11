import { useEffect, useState } from 'react';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import { Search, CheckCircle, XCircle, Users, Save, CheckCheck } from 'lucide-react';

export default function FacultyAttendance() {
  const [courses, setCourses]         = useState([]);
  const [selectedCourse, setSelectedCourse] = useState('');
  const [date, setDate]               = useState(new Date().toISOString().split('T')[0]);
  const [records, setRecords]         = useState([]);   // { student, name, roll, status }
  const [search, setSearch]           = useState('');
  const [submitting, setSubmitting]   = useState(false);
  const [loadingStudents, setLoadingStudents] = useState(false);

  // Load faculty courses with enrolled students
  useEffect(() => {
    api.get('/attendance/faculty-courses')
      .then(({ data }) => setCourses(data))
      .catch(() => toast.error('Failed to load courses'));
  }, []);

  // When course or date changes, load existing attendance OR prefill from enrolled students
  useEffect(() => {
    if (!selectedCourse) { setRecords([]); return; }

    setLoadingStudents(true);
    const course = courses.find(c => c._id === selectedCourse);
    const enrolled = (course?.students || []).map(s => ({
      student: s._id,
      name:    s.user?.name || '—',
      roll:    s.rollNumber,
      status:  'present',
    }));

    // Try to fetch existing attendance for this date
    api.get(`/attendance/course/${selectedCourse}/date/${date}`)
      .then(({ data }) => {
        if (data && data.records?.length) {
          // Merge existing statuses with enrolled list
          setRecords(enrolled.map(r => {
            const existing = data.records.find(e => e.student?.toString() === r.student?.toString());
            return existing ? { ...r, status: existing.status } : r;
          }));
        } else {
          setRecords(enrolled);
        }
      })
      .catch(() => setRecords(enrolled))
      .finally(() => setLoadingStudents(false));
  }, [selectedCourse, date, courses]);

  const setStatus = (idx, status) =>
    setRecords(prev => prev.map((r, i) => i === idx ? { ...r, status } : r));

  const markAll = (status) =>
    setRecords(prev => prev.map(r => ({ ...r, status })));

  const handleSubmit = async () => {
    if (!selectedCourse) return toast.error('Select a course');
    if (!records.length) return toast.error('No students to mark');
    setSubmitting(true);
    try {
      await api.post('/attendance', {
        courseId: selectedCourse,
        date,
        records: records.map(({ student, status }) => ({ student, status })),
      });
      toast.success('Attendance saved successfully');
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    setSubmitting(false);
  };

  const presentCount = records.filter(r => r.status === 'present').length;
  const absentCount  = records.filter(r => r.status === 'absent').length;

  const filtered = search.trim()
    ? records.filter(r =>
        r.name.toLowerCase().includes(search.toLowerCase()) ||
        r.roll.toLowerCase().includes(search.toLowerCase()))
    : records;

  const statusStyle = (s) => ({
    present: { color:'#4ade80', bg:'rgba(74,222,128,0.12)', border:'rgba(74,222,128,0.3)' },
    absent:  { color:'#f87171', bg:'rgba(248,113,113,0.12)', border:'rgba(248,113,113,0.3)' },
  }[s] || { color:'#c9a227', bg:'rgba(201,162,39,0.1)', border:'rgba(201,162,39,0.25)' });

  return (
    <div className="space-y-5 animate-fade-in">
      <div>
        <p className="section-subtitle text-xs mb-1">Faculty</p>
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <CheckCircle size={20} style={{color:'#c9a227'}} /> Mark Attendance
        </h2>
      </div>

      {/* Controls */}
      <div className="card">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="label">Select Course</label>
            <select className="input" value={selectedCourse} onChange={e => { setSelectedCourse(e.target.value); setSearch(''); }}>
              <option value="">-- Select Course --</option>
              {courses.map(c => (
                <option key={c._id} value={c._id}>
                  {c.name} ({c.code}) · {c.students?.length || 0} students
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Date</label>
            <input type="date" className="input" value={date}
              onChange={e => setDate(e.target.value)}
              max={new Date().toISOString().split('T')[0]} />
          </div>
        </div>
      </div>

      {/* Student List */}
      {selectedCourse && (
        <>
          {/* Toolbar */}
          <div className="card">
            <div className="flex flex-wrap items-center gap-3">
              {/* Search */}
              <div className="flex-1 min-w-48 relative">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
                <input className="input pl-9 text-sm" placeholder="Search by name or roll number..."
                  value={search} onChange={e => setSearch(e.target.value)} />
              </div>

              {/* Summary badges */}
              <div className="flex items-center gap-2 text-sm">
                <span className="flex items-center gap-1 px-3 py-1.5 rounded-lg font-semibold"
                  style={{background:'rgba(74,222,128,0.12)', color:'#4ade80', border:'1px solid rgba(74,222,128,0.25)'}}>
                  <CheckCircle size={13} /> {presentCount} Present
                </span>
                <span className="flex items-center gap-1 px-3 py-1.5 rounded-lg font-semibold"
                  style={{background:'rgba(248,113,113,0.12)', color:'#f87171', border:'1px solid rgba(248,113,113,0.25)'}}>
                  <XCircle size={13} /> {absentCount} Absent
                </span>
                <span className="px-3 py-1.5 rounded-lg text-white/40 text-xs"
                  style={{background:'rgba(255,255,255,0.05)'}}>
                  {records.length} total
                </span>
              </div>

              {/* Bulk actions */}
              <div className="flex gap-2">
                <button onClick={() => markAll('present')}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold transition-colors"
                  style={{background:'rgba(74,222,128,0.15)', color:'#4ade80', border:'1px solid rgba(74,222,128,0.3)'}}>
                  <CheckCheck size={13} /> All Present
                </button>
                <button onClick={() => markAll('absent')}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold transition-colors"
                  style={{background:'rgba(248,113,113,0.15)', color:'#f87171', border:'1px solid rgba(248,113,113,0.3)'}}>
                  <XCircle size={13} /> All Absent
                </button>
              </div>
            </div>
          </div>

          {/* Table */}
          {loadingStudents ? (
            <div className="flex items-center justify-center py-16">
              <div className="w-8 h-8 border-2 border-white/10 border-t-yellow-400 rounded-full animate-spin" />
            </div>
          ) : filtered.length > 0 ? (
            <div className="card p-0 overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr style={{borderBottom:'1px solid rgba(201,162,39,0.15)'}}>
                    {['#', 'Student', 'Roll No.', 'Status', 'Action'].map(h => (
                      <th key={h} className="text-left py-3.5 px-4 text-xs font-bold uppercase tracking-wider"
                        style={{color:'rgba(201,162,39,0.65)'}}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((r, i) => {
                    const ss = statusStyle(r.status);
                    const realIdx = records.findIndex(rec => rec.student === r.student);
                    return (
                      <tr key={r.student} className="table-row"
                        style={{borderBottom:'1px solid rgba(255,255,255,0.05)'}}>
                        <td className="py-3 px-4 text-white/30 text-xs">{i + 1}</td>
                        <td className="py-3 px-4 font-medium text-white/85">{r.name}</td>
                        <td className="py-3 px-4 text-white/45 font-mono text-xs">{r.roll}</td>
                        <td className="py-3 px-4">
                          <span className="px-2.5 py-1 rounded-lg text-xs font-semibold capitalize"
                            style={{color:ss.color, background:ss.bg, border:`1px solid ${ss.border}`}}>
                            {r.status}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex gap-2">
                            <button onClick={() => setStatus(realIdx, 'present')}
                              className="px-2.5 py-1 rounded-lg text-xs font-semibold transition-all"
                              style={r.status === 'present'
                                ? {background:'rgba(74,222,128,0.2)', color:'#4ade80', border:'1px solid rgba(74,222,128,0.4)'}
                                : {background:'rgba(255,255,255,0.05)', color:'rgba(255,255,255,0.3)', border:'1px solid rgba(255,255,255,0.1)'}}>
                              P
                            </button>
                            <button onClick={() => setStatus(realIdx, 'absent')}
                              className="px-2.5 py-1 rounded-lg text-xs font-semibold transition-all"
                              style={r.status === 'absent'
                                ? {background:'rgba(248,113,113,0.2)', color:'#f87171', border:'1px solid rgba(248,113,113,0.4)'}
                                : {background:'rgba(255,255,255,0.05)', color:'rgba(255,255,255,0.3)', border:'1px solid rgba(255,255,255,0.1)'}}>
                              A
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="card text-center py-16">
              <Users size={40} className="mx-auto mb-3 text-white/15" />
              <p className="text-white/30">
                {search ? 'No students match your search' : 'No students enrolled in this course'}
              </p>
              {!search && (
                <p className="text-white/20 text-xs mt-1">Ask admin to enroll students via Course Management</p>
              )}
            </div>
          )}

          {/* Save Button */}
          {records.length > 0 && (
            <button onClick={handleSubmit} disabled={submitting}
              className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold disabled:opacity-60 transition-all"
              style={{background:'linear-gradient(135deg,#c9a227,#ffca28)', color:'#0a1628'}}>
              <Save size={15} />
              {submitting ? 'Saving...' : 'Save Attendance'}
            </button>
          )}
        </>
      )}

      {!selectedCourse && (
        <div className="card text-center py-16">
          <CheckCircle size={40} className="mx-auto mb-3 text-white/15" />
          <p className="text-white/30">Select a course above to mark attendance</p>
        </div>
      )}
    </div>
  );
}
