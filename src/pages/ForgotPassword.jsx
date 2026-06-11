import { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { GraduationCap, ArrowLeft, Mail, CheckCircle } from 'lucide-react';
import usePageTitle from '../hooks/usePageTitle';

export default function ForgotPassword() {
  const [email, setEmail]     = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent]       = useState(false);
  usePageTitle('Reset Password');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/auth/forgot-password', { email });
      setSent(true);
      toast.success('Reset instructions sent!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send reset email');
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center overflow-hidden">
      <div className="absolute inset-0" style={{
        backgroundImage: "url('https://images.unsplash.com/photo-1562774053-701939374585?w=1920&q=80')",
        backgroundSize: 'cover', backgroundPosition: 'center',
      }} />
      <div className="absolute inset-0" style={{ background: 'linear-gradient(135deg,rgba(4,7,31,0.93) 0%,rgba(13,23,87,0.87) 100%)' }} />

      <Link to="/login" className="absolute top-6 left-6 flex items-center gap-2 text-white/50 hover:text-white transition-colors text-sm z-10">
        <ArrowLeft size={16} /> Back to Login
      </Link>

      <div className="relative z-10 w-full max-w-md px-4">
        <div className="text-center mb-8 animate-fade-up">
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-gold"
            style={{ background: 'linear-gradient(135deg,#c9a227,#ffca28)' }}>
            <GraduationCap size={32} className="text-navy-900" />
          </div>
          <h1 className="font-display text-3xl font-bold text-white">Reset Password</h1>
          <p className="text-white/40 text-sm mt-1">Global Pathway  University Portal</p>
        </div>

        <div className="glass-dark p-8 animate-fade-up delay-100">
          {sent ? (
            <div className="text-center py-4">
              <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4"
                style={{ background: 'rgba(74,222,128,0.15)', border: '2px solid rgba(74,222,128,0.4)' }}>
                <CheckCircle size={32} className="text-green-400" />
              </div>
              <h3 className="text-white font-semibold text-lg mb-2">Email Sent!</h3>
              <p className="text-white/50 text-sm mb-6">Check your inbox for password reset instructions.</p>
              <Link to="/login" className="btn-gold text-sm px-6 py-2.5 inline-block"
                style={{ background: 'linear-gradient(135deg,#c9a227,#ffca28)' }}>
                Back to Login
              </Link>
            </div>
          ) : (
            <>
              <h2 className="text-lg font-bold text-white mb-1">Forgot your password?</h2>
              <p className="text-white/40 text-sm mb-6">Enter your registered email and we'll send you reset instructions.</p>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="label">Email Address</label>
                  <div className="relative">
                    <Mail size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" />
                    <input type="email" className="input pl-10" placeholder="your@college.edu"
                      value={email} onChange={e => setEmail(e.target.value)} required />
                  </div>
                </div>
                <button type="submit" disabled={loading}
                  className="btn-gold w-full py-3 text-sm flex items-center justify-center gap-2"
                  style={{ background: 'linear-gradient(135deg,#c9a227,#ffca28)' }}>
                  {loading ? <><div className="w-4 h-4 border-2 border-navy-900/40 border-t-navy-900 rounded-full animate-spin" /> Sending...</> : 'Send Reset Link'}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
