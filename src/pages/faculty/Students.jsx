import { useEffect, useState } from 'react';
import api from '../../api/axios';
import { Search, Users, BookOpen } from 'lucide-react';

export default function FacultyStudents() {
  const [courses, setCourses]   = useState([]);  // faculty-courses with students
  const [loading, setLoading]   = useState(true);
  const [search, setSearch]     = useState('');
  const [activeCourse, setActiveCourse] = useState('all');

  useEffect(() => {
    api.get('/attendance/faculty-courses')
      .then(({ data }) => setCourses(data))
      .finally(() => setLoading(false));
  }, []);

  // Build deduplicated student list with course info
  const allStudents = [];
  const seen = new Set();
  courses.forEach(course => {
    (course.students || []).forEach(s => {
      if (!seen.has(s._id)) {
        seen.add(s._id);
        allStudents.push({ ...s, courseCode: course.code, courseName: course.name });
      }
    });
  });

  const displayStudents = (activeCourse === 'all'
    ? allStudents
    : (courses.find(c => c._id === activeCourse)?.students || [])
  ).filter(s =>
    s.user?.name?.toLowerCase().includes(search.toLowerCase()) ||
    s.rollNumber?.toLowerCase().includes(search.toLowerCase())
  );

  const totalEnrolled = courses.reduce((s, c) => s + (c.students?.length || 0), 0);

  if (loading) return (
    <div className="flex items-center justify-center py-20">
      <div className="w-10 h-10 border-2 border-white/10 border-t-yellow-400 rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="space-y-5 animate-fade-in">
      <div>
        <p className="section-subtitle text-xs mb-1">Faculty</p>
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <Users size={20} style={{ color:'#c9a227' }} /> My Students
        </h2>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        <div className="card text-center py-4">
          <p className="text-2xl font-bold mb-1" style={{ color:'#c9a227' }}>{allStudents.length}</p>
          <p className="text-white/40 text-xs">Unique Students</p>
        </div>
        <div className="card text-center py-4">
          <p className="text-2xl font-bold mb-1 text-blue-400">{courses.length}</p>
          <p className="text-white/40 text-xs">Assigned Courses</p>
        </div>
        <div className="card text-center py-4 hidden sm:block">
          <p className="text-2xl font-bold mb-1 text-green-400">{totalEnrolled}</p>
          <p className="text-white/40 text-xs">Total Enrollments</p>
        </div>
      </div>

      {/* Course filter tabs */}
      {courses.length > 0 && (
        <div className="card">
          <p className="text-xs text-white/40 mb-3 uppercase tracking-wider font-semibold">Filter by Course</p>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setActiveCourse('all')}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold transition-all"
              style={activeCourse === 'all'
                ? { background:'linear-gradient(135deg,#c9a227,#ffca28)', color:'#0a1628' }
                : { background:'rgba(255,255,255,0.05)', color:'rgba(255,255,255,0.5)', border:'1px solid rgba(255,255,255,0.1)' }}>
              All Courses ({allStudents.length})
            </button>
            {courses.map(c => (
              <button
                key={c._id}
                onClick={() => setActiveCourse(c._id)}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold transition-all"
                style={activeCourse === c._id
                  ? { background:'linear-gradient(135deg,#1565c0,#1976d2)', color:'#fff' }
                  : { background:'rgba(255,255,255,0.05)', color:'rgba(255,255,255,0.5)', border:'1px solid rgba(255,255,255,0.1)' }}>
                {c.code} ({c.students?.length || 0})
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Search */}
      <div className="relative max-w-sm">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
        <input className="input pl-9" placeholder="Search by name or roll number..."
          value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      {/* Student Grid */}
      {displayStudents.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {displayStudents.map(s => (
            <div key={s._id} className="card hover:scale-[1.01] transition-all duration-200 group">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-sm shrink-0"
                  style={{ background:'linear-gradient(135deg,#1a237e,#3949ab)' }}>
                  {s.user?.name?.[0]}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-white/85 text-sm truncate">{s.user?.name}</p>
                  <p className="text-xs font-mono" style={{ color:'#c9a227' }}>{s.rollNumber}</p>
                </div>
                <span className={s.user?.isActive ? 'badge-green text-xs' : 'badge-red text-xs'}>
                  {s.user?.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs"
                style={{ borderTop:'1px solid rgba(255,255,255,0.06)', paddingTop: 10 }}>
                <div>
                  <p className="text-white/30 uppercase tracking-wide mb-0.5">Dept</p>
                  <p className="text-white/70 font-medium truncate">{s.department?.name || '—'}</p>
                </div>
                <div>
                  <p className="text-white/30 uppercase tracking-wide mb-0.5">Semester</p>
                  <p className="text-white/70 font-medium">Sem {s.semester}</p>
                </div>
                {activeCourse === 'all' && s.courseName && (
                  <div className="col-span-2">
                    <p className="text-white/30 uppercase tracking-wide mb-0.5">Course</p>
                    <p className="font-medium truncate flex items-center gap-1" style={{ color:'#60a5fa' }}>
                      <BookOpen size={10} /> {s.courseName}
                    </p>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="card text-center py-16">
          <Users size={40} className="mx-auto mb-3 text-white/15" />
          <p className="text-white/30">
            {search ? 'No students match your search' : courses.length === 0 ? 'No courses assigned to you yet' : 'No students enrolled in this course'}
          </p>
          {!search && courses.length === 0 && (
            <p className="text-white/20 text-xs mt-1">Ask admin to assign courses via Course Management</p>
          )}
        </div>
      )}
    </div>
  );
}
