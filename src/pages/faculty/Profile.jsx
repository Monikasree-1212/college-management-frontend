import { useEffect, useState } from 'react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import { User, Lock, Save, BookOpen, Users } from 'lucide-react';

export default function FacultyProfile() {
  const { user, setUser }   = useAuth();
  const [profile, setProfile] = useState(null);
  const [form, setForm]       = useState({ name:'', phone:'' });
  const [pwForm, setPwForm]   = useState({ currentPassword:'', newPassword:'' });

  useEffect(() => {
    api.get('/faculty/me').then(({ data }) => setProfile(data));
    setForm({ name: user?.name || '', phone: user?.phone || '' });
  }, [user]);

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.put('/auth/update-profile', form);
      setUser(data);
      toast.success('Profile updated');
    } catch { toast.error('Failed'); }
  };

  const handlePw = async (e) => {
    e.preventDefault();
    try {
      await api.put('/auth/change-password', pwForm);
      toast.success('Password changed');
      setPwForm({ currentPassword:'', newPassword:'' });
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const infoItems = profile ? [
    ['Employee ID',  profile.employeeId],
    ['Department',   profile.department?.name],
    ['Designation',  profile.designation],
    ['Qualification', profile.qualification || 'Not set'],
    ['Experience',   `${profile.experience || 0} years`],
    ['Join Date',    new Date(profile.joinDate).toLocaleDateString('en-IN')],
  ] : [];

  const totalStudents = (profile?.courses || []).reduce((s, c) => s + (c.studentCount || 0), 0);

  return (
    <div className="max-w-3xl space-y-5 animate-fade-in">
      <div>
        <p className="section-subtitle text-xs mb-1">Account</p>
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <User size={20} style={{ color:'#c9a227' }} /> My Profile
        </h2>
      </div>

      {/* Profile Header */}
      <div className="card">
        <div className="flex items-center gap-5 mb-6">
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-white text-2xl font-bold shadow-gold"
            style={{ background:'linear-gradient(135deg,#1565c0,#1976d2)' }}>
            {user?.name?.[0]}
          </div>
          <div>
            <h3 className="text-xl font-bold text-white">{user?.name}</h3>
            <p className="text-white/40 text-sm">{user?.email}</p>
            <span className="badge-blue mt-1 inline-flex">{profile?.designation || 'Faculty'}</span>
          </div>
          {/* Quick stats */}
          <div className="ml-auto hidden sm:flex gap-3">
            <div className="text-center px-4 py-2 rounded-xl"
              style={{ background:'rgba(201,162,39,0.1)', border:'1px solid rgba(201,162,39,0.2)' }}>
              <p className="text-xl font-bold" style={{ color:'#c9a227' }}>{profile?.courses?.length || 0}</p>
              <p className="text-xs text-white/40">Courses</p>
            </div>
            <div className="text-center px-4 py-2 rounded-xl"
              style={{ background:'rgba(96,165,250,0.1)', border:'1px solid rgba(96,165,250,0.2)' }}>
              <p className="text-xl font-bold text-blue-400">{totalStudents}</p>
              <p className="text-xs text-white/40">Students</p>
            </div>
          </div>
        </div>
        <div className="gold-line mb-5" />
        <div className="grid grid-cols-2 gap-3">
          {infoItems.map(([k, v]) => (
            <div key={k} className="p-3 rounded-xl"
              style={{ background:'rgba(255,255,255,0.04)', border:'1px solid rgba(255,255,255,0.07)' }}>
              <p className="text-xs font-semibold uppercase tracking-wider mb-1"
                style={{ color:'rgba(201,162,39,0.6)' }}>{k}</p>
              <p className="text-sm text-white/80 font-medium">{v || '—'}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Assigned Courses */}
      <div className="card">
        <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
          <BookOpen size={16} style={{ color:'#c9a227' }} /> Assigned Courses
          {profile?.courses?.length > 0 && (
            <span className="ml-auto badge-gold text-xs">{profile.courses.length} total</span>
          )}
        </h3>

        {!profile?.courses?.length ? (
          <div className="text-center py-8">
            <BookOpen size={32} className="mx-auto mb-2 text-white/15" />
            <p className="text-white/30 text-sm">No courses assigned yet</p>
            <p className="text-white/20 text-xs mt-1">Admin will assign courses via Course Management</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {profile.courses.map(c => (
              <div key={c._id} className="p-4 rounded-xl group hover:scale-[1.01] transition-all duration-200"
                style={{ background:'rgba(255,255,255,0.04)', border:'1px solid rgba(255,255,255,0.07)' }}>
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <p className="font-semibold text-white/90 text-sm leading-snug">{c.name}</p>
                    <p className="text-xs font-mono mt-0.5" style={{ color:'#c9a227' }}>{c.code}</p>
                  </div>
                  <span className="badge-gold text-xs shrink-0 ml-2">Sem {c.semester}</span>
                </div>
                <div className="flex items-center justify-between text-xs"
                  style={{ borderTop:'1px solid rgba(255,255,255,0.06)', paddingTop: 8, marginTop: 4 }}>
                  <span className="text-white/35 flex items-center gap-1">
                    <BookOpen size={10} /> {c.credits} credits
                  </span>
                  <span className="flex items-center gap-1 font-semibold"
                    style={{ color: c.studentCount > 0 ? '#4ade80' : 'rgba(255,255,255,0.25)' }}>
                    <Users size={10} />
                    {c.studentCount || 0} students
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Update Profile */}
      <div className="card">
        <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
          <User size={16} style={{ color:'#c9a227' }} /> Update Profile
        </h3>
        <form onSubmit={handleUpdate} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Full Name</label>
              <input className="input" value={form.name} onChange={e => setForm({ ...form, name:e.target.value })} />
            </div>
            <div>
              <label className="label">Phone</label>
              <input className="input" value={form.phone} onChange={e => setForm({ ...form, phone:e.target.value })} />
            </div>
          </div>
          <button type="submit" className="btn-gold flex items-center gap-2 text-sm"
            style={{ background:'linear-gradient(135deg,#c9a227,#ffca28)' }}>
            <Save size={15} /> Save Changes
          </button>
        </form>
      </div>

      {/* Change Password */}
      <div className="card">
        <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
          <Lock size={16} style={{ color:'#c9a227' }} /> Change Password
        </h3>
        <form onSubmit={handlePw} className="space-y-4">
          <div>
            <label className="label">Current Password</label>
            <input type="password" className="input" value={pwForm.currentPassword}
              onChange={e => setPwForm({ ...pwForm, currentPassword:e.target.value })} required />
          </div>
          <div>
            <label className="label">New Password</label>
            <input type="password" className="input" value={pwForm.newPassword}
              onChange={e => setPwForm({ ...pwForm, newPassword:e.target.value })} required />
          </div>
          <button type="submit" className="btn-navy flex items-center gap-2 text-sm">
            <Lock size={15} /> Change Password
          </button>
        </form>
      </div>
    </div>
  );
}
