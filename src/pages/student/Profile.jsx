import { useEffect, useState, useRef } from 'react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import { User, Lock, Save, Camera, QrCode, IdCard } from 'lucide-react';
import { usePdfDownload } from '../../hooks/usePdfDownload';
import DownloadButton from '../../components/shared/DownloadButton';
import QRCodeLib from 'qrcode';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export default function StudentProfile() {
  const { user, setUser }       = useAuth();
  const { download, loading }   = usePdfDownload();
  const [profile, setProfile]   = useState(null);
  const [form, setForm]         = useState({ name: '', phone: '' });
  const [pwForm, setPwForm]     = useState({ currentPassword: '', newPassword: '' });
  const [preview, setPreview]   = useState(null);
  const [photoFile, setPhotoFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState('');
  const fileRef = useRef();

  useEffect(() => {
    api.get('/students/me').then(({ data }) => {
      setProfile(data);
      if (data?.rollNumber && data?._id) {
        QRCodeLib.toDataURL(`GPU-${data.rollNumber}-${data._id}`, {
          width: 120, margin: 1,
          color: { dark: '#0a1628', light: '#ffffff' },
        }).then(setQrDataUrl).catch(() => {});
      }
    });
    setForm({ name: user?.name || '', phone: user?.phone || '' });
  }, [user]);

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.type.match(/image\/(jpeg|jpg|png|webp)/)) {
      toast.error('Only JPEG, PNG, or WebP images allowed');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image must be under 5MB');
      return;
    }
    setPhotoFile(file);
    setPreview(URL.createObjectURL(file));
  };

  const handlePhotoUpload = async () => {
    if (!photoFile || !profile?._id) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('photo', photoFile);
      const { data } = await api.post(`/students/upload-photo/${profile._id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setProfile(data.student);
      setPhotoFile(null);
      setPreview(null);
      toast.success('Profile photo updated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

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
      setPwForm({ currentPassword: '', newPassword: '' });
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const photoSrc = preview
    || (profile?.photo ? `${API_URL}/uploads/students/${profile.photo}` : null);

  const infoItems = profile ? [
    ['Roll Number',   profile.rollNumber],
    ['Semester',      `Semester ${profile.semester}`],
    ['Department',    profile.department?.name],
    ['Admission Date', new Date(profile.admissionDate).toLocaleDateString('en-IN')],
    ['Blood Group',   profile.bloodGroup || 'Not set'],
    ['Guardian',      profile.guardianName || 'Not set'],
  ] : [];

  return (
    <div className="max-w-3xl space-y-5 animate-fade-in">
      <div>
        <p className="section-subtitle text-xs mb-1">Account</p>
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <User size={20} style={{ color: '#c9a227' }} /> My Profile
        </h2>
      </div>

      {/* Profile Header with Photo Upload */}
      <div className="card">
        <div className="flex items-start gap-6 mb-6">

          {/* Photo Area */}
          <div className="flex flex-col items-center gap-2 flex-shrink-0">
            <div className="relative">
              <div className="w-24 h-24 rounded-full overflow-hidden flex items-center justify-center text-white text-3xl font-bold shadow-gold"
                style={{ background: 'linear-gradient(135deg,#1a237e,#3949ab)', border: '3px solid #c9a227' }}>
                {photoSrc
                  ? <img src={photoSrc} alt="Profile" className="w-full h-full object-cover" />
                  : (user?.name?.[0] || 'S')}
              </div>
              <button onClick={() => fileRef.current.click()}
                className="absolute bottom-0 right-0 w-7 h-7 rounded-full flex items-center justify-center transition-transform hover:scale-110"
                style={{ background: '#c9a227', border: '2px solid #0a1628' }}
                title="Change photo">
                <Camera size={13} color="#0a1628" />
              </button>
            </div>
            <input ref={fileRef} type="file" accept="image/jpeg,image/jpg,image/png,image/webp"
              className="hidden" onChange={handlePhotoChange} />
            {photoFile && (
              <button onClick={handlePhotoUpload} disabled={uploading}
                className="text-xs px-3 py-1.5 rounded-lg font-semibold disabled:opacity-60"
                style={{ background: 'linear-gradient(135deg,#c9a227,#ffca28)', color: '#0a1628' }}>
                {uploading ? 'Saving...' : 'Save Photo'}
              </button>
            )}
            {!photoFile && (
              <button onClick={() => fileRef.current.click()}
                className="text-xs text-white/40 hover:text-white/70 transition-colors flex items-center gap-1">
                <Camera size={11} /> Change
              </button>
            )}
          </div>

          {/* Name & Email */}
          <div className="flex-1">
            <h3 className="text-xl font-bold text-white">{user?.name}</h3>
            <p className="text-white/40 text-sm">{user?.email}</p>
            <span className="badge-green mt-1 inline-flex">Student</span>
            {profile?.rollNumber && (
              <p className="text-xs mt-1" style={{ color: '#c9a227' }}>{profile.rollNumber}</p>
            )}
          </div>

          {/* QR Code */}
          {qrDataUrl && (
            <div className="flex flex-col items-center gap-1 flex-shrink-0">
              <div className="p-2 rounded-xl" style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(201,162,39,0.3)' }}>
                <img src={qrDataUrl} alt="QR Code" className="w-20 h-20 rounded" />
              </div>
              <p className="text-xs text-white/30 flex items-center gap-1"><QrCode size={10} /> Student QR</p>
            </div>
          )}
        </div>

        <div className="gold-line mb-5" />
        <div className="grid grid-cols-2 gap-3">
          {infoItems.map(([k, v]) => (
            <div key={k} className="p-3 rounded-xl"
              style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}>
              <p className="text-xs font-semibold uppercase tracking-wider mb-1"
                style={{ color: 'rgba(201,162,39,0.6)' }}>{k}</p>
              <p className="text-sm text-white/80 font-medium">{v || '—'}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Download Documents */}
      <div className="card">
        <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
          <IdCard size={16} style={{ color: '#c9a227' }} /> Download Documents
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <DownloadButton label="ID Card"            loading={loading['id-card']}
            onClick={() => download('/reports/id-card/me', `id-card-${profile?.rollNumber}.pdf`, 'id-card')} />
          <DownloadButton label="Bonafide Certificate" loading={loading['bonafide']}
            onClick={() => download('/reports/bonafide/me', `bonafide-${profile?.rollNumber}.pdf`, 'bonafide')} />
          <DownloadButton label="Attendance Report"  loading={loading['attendance']}
            onClick={() => download('/reports/attendance/me', `attendance-${profile?.rollNumber}.pdf`, 'attendance')} />
          <DownloadButton label="Result Report"      loading={loading['results']}
            onClick={() => download('/reports/results/me', `results-${profile?.rollNumber}.pdf`, 'results')} />
          <DownloadButton label="Fee Receipt"        loading={loading['fee-receipt']}
            onClick={() => download('/reports/fee-receipt/me', `fee-receipt-${profile?.rollNumber}.pdf`, 'fee-receipt')} />
          <DownloadButton label="Grade Card"         loading={loading['grade-card']}
            onClick={() => download('/reports/grade-card/me', `grade-card-${profile?.rollNumber}.pdf`, 'grade-card')} />
        </div>
      </div>

      {/* Update Profile */}
      <div className="card">
        <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
          <User size={16} style={{ color: '#c9a227' }} /> Update Profile
        </h3>
        <form onSubmit={handleUpdate} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Full Name</label>
              <input className="input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
            </div>
            <div>
              <label className="label">Phone</label>
              <input className="input" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
            </div>
          </div>
          <button type="submit" className="btn-gold flex items-center gap-2 text-sm"
            style={{ background: 'linear-gradient(135deg,#c9a227,#ffca28)' }}>
            <Save size={15} /> Save Changes
          </button>
        </form>
      </div>

      {/* Change Password */}
      <div className="card">
        <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
          <Lock size={16} style={{ color: '#c9a227' }} /> Change Password
        </h3>
        <form onSubmit={handlePw} className="space-y-4">
          <div>
            <label className="label">Current Password</label>
            <input type="password" className="input" value={pwForm.currentPassword}
              onChange={e => setPwForm({ ...pwForm, currentPassword: e.target.value })} required />
          </div>
          <div>
            <label className="label">New Password</label>
            <input type="password" className="input" value={pwForm.newPassword}
              onChange={e => setPwForm({ ...pwForm, newPassword: e.target.value })} required />
          </div>
          <button type="submit" className="btn-navy flex items-center gap-2 text-sm">
            <Lock size={15} /> Change Password
          </button>
        </form>
      </div>
    </div>
  );
}
