import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import {
  GraduationCap, Eye, EyeOff, ArrowLeft,
  Shield, Users, BookOpen, Globe,
  Lock, Mail, ChevronRight, Award,
} from 'lucide-react';
import usePageTitle from '../hooks/usePageTitle';

/* ── Role definitions ───────────────────────────────── */
/* Role tabs — used for the 3-button selector at top of login form */
const ROLES = [
  {
    role:     'student',
    email:    'student@college.edu',
    password: 'student123',
    icon:     Users,
    label:    'Student',
    desc:     'Access courses, results & fees',
    gradient: 'linear-gradient(135deg,#059669,#10b981)',
    ring:     'rgba(16,185,129,0.45)',
    pill:     { bg: 'rgba(16,185,129,0.14)', border: 'rgba(16,185,129,0.35)', color: '#6ee7b7' },
  },
  {
    role:     'faculty',
    email:    'faculty@college.edu',
    password: 'faculty123',
    icon:     BookOpen,
    label:    'Faculty',
    desc:     'Manage attendance & marks',
    gradient: 'linear-gradient(135deg,#1d4ed8,#3b82f6)',
    ring:     'rgba(59,130,246,0.45)',
    pill:     { bg: 'rgba(59,130,246,0.14)', border: 'rgba(59,130,246,0.35)', color: '#93c5fd' },
  },
  {
    role:     'admin',
    email:    'admin@college.edu',
    password: 'admin123',
    icon:     Shield,
    label:    'Admin',
    desc:     'Full system management',
    gradient: 'linear-gradient(135deg,#7c3aed,#a855f7)',
    ring:     'rgba(168,85,247,0.45)',
    pill:     { bg: 'rgba(168,85,247,0.14)', border: 'rgba(168,85,247,0.35)', color: '#d8b4fe' },
  },
];

/* All demo accounts shown in Quick Demo Access section (includes extra admin) */
const DEMO_ACCOUNTS = [
  ...ROLES,
  {
    role:     'admin',
    email:    'suryasekar626@gmail.com',
    password: 'Surya@123',
    icon:     Shield,
    label:    'Admin (Surya)',
    desc:     'Full system management',
    gradient: 'linear-gradient(135deg,#b45309,#f59e0b)',
    ring:     'rgba(245,158,11,0.45)',
    pill:     { bg: 'rgba(245,158,11,0.14)', border: 'rgba(245,158,11,0.35)', color: '#fcd34d' },
  },
];

/* ── Left hero panel (visible md+) ─────────────────── */
function HeroPanel() {
  const stats = [
    { value: '15,000+', label: 'Students Enrolled' },
    { value: '98%',     label: 'Placement Rate'    },
    { value: '200+',    label: 'Faculty Members'   },
    { value: '50+',     label: 'Programs Offered'  },
  ];

  return (
    <div className="hidden md:flex flex-col justify-between h-full px-10 py-12">
      {/* University name top-left */}
      <div className="flex items-center gap-3">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
          style={{
            background: 'linear-gradient(135deg,#b8901f,#ffca28)',
            boxShadow:  '0 0 20px rgba(201,162,39,0.50)',
          }}
        >
          <GraduationCap size={20} style={{ color: '#04071f' }} />
        </div>
        <div>
          <p
            className="font-bold text-white text-base leading-none"
            style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
          >
            Global Pathway University
          </p>
          <p className="text-xs mt-0.5" style={{ color: '#c9a227' }}>
            Excellence · Innovation · Impact
          </p>
        </div>
      </div>

      {/* Hero text */}
      <div>
        <div
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full mb-5 text-xs font-semibold"
          style={{
            background: 'rgba(201,162,39,0.14)',
            border:     '1px solid rgba(201,162,39,0.32)',
            color:      '#ffd54f',
          }}
        >
          <Award size={11} /> Ranked #1 in State — 2024
        </div>

        <h1
          className="text-4xl font-bold text-white leading-tight mb-4"
          style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
        >
          Shape Your <br />
          <span
            style={{
              background: 'linear-gradient(135deg,#c9a227,#ffca28,#e8b830)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor:  'transparent',
            }}
          >
            Future Here
          </span>
        </h1>

        <p className="text-sm leading-relaxed mb-8" style={{ color: 'rgba(255,255,255,0.55)' }}>
          A world-class institution committed to academic excellence,
          cutting-edge research and holistic development.
        </p>

        {/* Stats grid */}
        <div className="grid grid-cols-2 gap-3">
          {stats.map((s, i) => (
            <div
              key={i}
              className="rounded-xl px-4 py-3"
              style={{
                background: 'rgba(255,255,255,0.06)',
                border:     '1px solid rgba(255,255,255,0.10)',
              }}
            >
              <p
                className="text-xl font-bold leading-none mb-0.5"
                style={{
                  background: 'linear-gradient(135deg,#c9a227,#ffca28)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor:  'transparent',
                }}
              >
                {s.value}
              </p>
              <p className="text-xs" style={{ color: 'rgba(255,255,255,0.42)' }}>{s.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom accreditation */}
      <div className="flex items-center gap-3">
        <div
          className="h-px flex-1"
          style={{ background: 'linear-gradient(90deg,transparent,rgba(201,162,39,0.4))' }}
        />
        <span className="text-xs font-semibold" style={{ color: 'rgba(255,255,255,0.30)' }}>
          NAAC A++ · NBA Accredited · Est. 1999
        </span>
      </div>
    </div>
  );
}

/* ── Main Login component ───────────────────────────── */
export default function Login() {
  const [form,       setForm]       = useState({ email: '', password: '' });
  const [showPw,     setShowPw]     = useState(false);
  const [loading,    setLoading]    = useState(false);
  const [activeRole, setActiveRole] = useState(null);
  const { login }  = useAuth();
  const navigate   = useNavigate();
  usePageTitle('Sign In');

  /* Fill form from role card click */
  const fillRole = (r) => {
    setForm({ email: r.email, password: r.password });
    setActiveRole(r.role);
  };

  /* Submit */
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await login(form.email, form.password);
      toast.success(`Welcome back, ${user.name}!`);
      if      (user.role === 'admin')   navigate('/admin',   { replace: true });
      else if (user.role === 'faculty') navigate('/faculty', { replace: true });
      else                              navigate('/student', { replace: true });
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || 'Login failed. Check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative flex overflow-hidden">

      {/* ── Full-screen campus background ── */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            "url('https://images.unsplash.com/photo-1562774053-701939374585?w=1920&q=80')",
          backgroundSize:     'cover',
          backgroundPosition: 'center',
          backgroundRepeat:   'no-repeat',
        }}
      />

      {/* Deep overlay — left darker, right lighter so campus shows on right */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(105deg, rgba(4,7,31,0.97) 0%, rgba(8,14,59,0.93) 45%, rgba(4,7,31,0.80) 100%)',
        }}
      />

      {/* Ambient gold glow — top-left */}
      <div
        className="absolute pointer-events-none"
        style={{
          top: '-10%', left: '-5%',
          width: 480, height: 480,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(201,162,39,0.12) 0%, transparent 70%)',
          filter: 'blur(40px)',
        }}
      />

      {/* Ambient blue glow — bottom-right */}
      <div
        className="absolute pointer-events-none"
        style={{
          bottom: '-10%', right: '5%',
          width: 400, height: 400,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(26,35,126,0.20) 0%, transparent 70%)',
          filter: 'blur(40px)',
        }}
      />

      {/* ── Back to home link ── */}
      <Link
        to="/"
        className="absolute top-5 left-5 z-20 flex items-center gap-1.5 text-xs font-medium transition-all duration-200"
        style={{ color: 'rgba(255,255,255,0.45)' }}
        onMouseEnter={e => e.currentTarget.style.color = 'rgba(255,255,255,0.85)'}
        onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.45)'}
      >
        <ArrowLeft size={14} /> Back to Home
      </Link>

      {/* ── Split layout wrapper ── */}
      <div className="relative z-10 flex w-full min-h-screen">

        {/* Left hero panel — 45% width on md+ */}
        <div className="hidden md:block w-5/12 lg:w-[45%]">
          <HeroPanel />
        </div>

        {/* Right login panel — full width on mobile, 55% on md+ */}
        <div className="w-full md:w-7/12 lg:w-[55%] flex items-center justify-center px-4 py-10">

          <div className="w-full max-w-md">

            {/* Mobile-only logo (hidden on md+) */}
            <div className="flex md:hidden flex-col items-center gap-2 mb-8 animate-fade-up">
              <div
                className="w-14 h-14 rounded-2xl flex items-center justify-center"
                style={{
                  background: 'linear-gradient(135deg,#b8901f,#ffca28)',
                  boxShadow:  '0 0 24px rgba(201,162,39,0.50)',
                }}
              >
                <GraduationCap size={28} style={{ color: '#04071f' }} />
              </div>
              <div className="text-center">
                <p
                  className="font-bold text-white text-lg leading-none"
                  style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                >
                  Global Pathway University
                </p>
                <p className="text-xs mt-0.5" style={{ color: '#c9a227' }}>Student Portal</p>
              </div>
            </div>

            {/* ── Glassmorphism login card ── */}
            <div
              className="animate-fade-up"
              style={{
                background:           'rgba(4,7,31,0.72)',
                backdropFilter:       'blur(32px)',
                WebkitBackdropFilter: 'blur(32px)',
                border:               '1px solid rgba(255,255,255,0.11)',
                borderRadius:         '1.5rem',
                boxShadow:            '0 32px 80px rgba(0,0,0,0.60), inset 0 1px 0 rgba(255,255,255,0.07)',
              }}
            >
              {/* Card top gold line */}
              <div
                style={{
                  height: 1,
                  borderRadius: '1.5rem 1.5rem 0 0',
                  background: 'linear-gradient(90deg, transparent 10%, rgba(201,162,39,0.55) 50%, transparent 90%)',
                }}
              />

              <div className="px-7 pt-6 pb-7">

                {/* Header */}
                <div className="mb-6">
                  <div className="flex items-center gap-2 mb-1">
                    <Lock size={14} style={{ color: '#c9a227' }} />
                    <h2 className="text-lg font-bold text-white">Sign In</h2>
                  </div>
                  <p className="text-xs" style={{ color: 'rgba(255,255,255,0.40)' }}>
                    Enter your credentials to access Global Pathway University portal
                  </p>
                </div>

                {/* ── Role selector tabs ── */}
                <div className="grid grid-cols-3 gap-2 mb-6">
                  {ROLES.map((r) => {
                    const active = activeRole === r.role;
                    return (
                      <button
                        key={r.role}
                        type="button"
                        onClick={() => fillRole(r)}
                        className="flex flex-col items-center gap-1.5 py-3 px-2 rounded-xl transition-all duration-200 text-xs font-semibold"
                        style={{
                          background: active ? r.pill.bg       : 'rgba(255,255,255,0.04)',
                          border:     active ? `1px solid ${r.pill.border}` : '1px solid rgba(255,255,255,0.09)',
                          color:      active ? r.pill.color    : 'rgba(255,255,255,0.45)',
                          boxShadow:  active ? `0 4px 14px ${r.ring}` : 'none',
                          transform:  active ? 'translateY(-1px)' : 'none',
                        }}
                      >
                        <div
                          className="w-7 h-7 rounded-lg flex items-center justify-center"
                          style={{ background: active ? r.gradient : 'rgba(255,255,255,0.07)' }}
                        >
                          <r.icon size={13} style={{ color: active ? '#fff' : 'rgba(255,255,255,0.40)' }} />
                        </div>
                        {r.label}
                      </button>
                    );
                  })}
                </div>

                {/* ── Form ── */}
                <form onSubmit={handleSubmit} className="space-y-4">

                  {/* Email */}
                  <div>
                    <label className="label">Email Address</label>
                    <div className="relative">
                      <Mail
                        size={14}
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                        style={{ color: 'rgba(255,255,255,0.28)' }}
                      />
                      <input
                        type="email"
                        className="input pl-10"
                        placeholder="your@globalpathway.edu"
                        value={form.email}
                        onChange={e => setForm({ ...form, email: e.target.value })}
                        required
                      />
                    </div>
                  </div>

                  {/* Password */}
                  <div>
                    <label className="label">Password</label>
                    <div className="relative">
                      <Lock
                        size={14}
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                        style={{ color: 'rgba(255,255,255,0.28)' }}
                      />
                      <input
                        type={showPw ? 'text' : 'password'}
                        className="input pl-10 pr-11"
                        placeholder="••••••••"
                        value={form.password}
                        onChange={e => setForm({ ...form, password: e.target.value })}
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPw(v => !v)}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 transition-colors"
                        style={{ color: 'rgba(255,255,255,0.35)' }}
                        onMouseEnter={e => e.currentTarget.style.color = 'rgba(255,255,255,0.75)'}
                        onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.35)'}
                      >
                        {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
                      </button>
                    </div>
                  </div>

                  {/* Remember + Forgot */}
                  <div className="flex items-center justify-between">
                    <label
                      className="flex items-center gap-2 cursor-pointer select-none text-xs"
                      style={{ color: 'rgba(255,255,255,0.45)' }}
                    >
                      <input
                        type="checkbox"
                        className="rounded border-white/20 bg-transparent accent-yellow-400"
                      />
                      Remember me
                    </label>
                    <Link
                      to="/forgot-password"
                      className="text-xs font-semibold transition-colors"
                      style={{ color: '#c9a227' }}
                      onMouseEnter={e => e.currentTarget.style.color = '#ffd54f'}
                      onMouseLeave={e => e.currentTarget.style.color = '#c9a227'}
                    >
                      Forgot password?
                    </Link>
                  </div>

                  {/* Submit */}
                  <button
                    type="submit"
                    disabled={loading}
                    className="btn-gold w-full py-3 text-sm font-bold flex items-center justify-center gap-2 mt-1"
                    style={{ background: 'linear-gradient(135deg,#b8901f,#e8b830,#ffca28)' }}
                  >
                    {loading ? (
                      <>
                        <div
                          className="w-4 h-4 rounded-full border-2 border-t-transparent"
                          style={{
                            borderColor: 'rgba(4,7,31,0.35)',
                            borderTopColor: '#04071f',
                            animation: 'spin 0.7s linear infinite',
                          }}
                        />
                        Signing in…
                      </>
                    ) : (
                      <>
                        Sign In to Portal
                        <ChevronRight size={15} />
                      </>
                    )}
                  </button>
                </form>

                {/* Divider */}
                <div className="flex items-center gap-3 my-5">
                  <div className="flex-1 h-px" style={{ background: 'rgba(255,255,255,0.08)' }} />
                  <span className="text-xs" style={{ color: 'rgba(255,255,255,0.28)' }}>
                    Quick Demo Access
                  </span>
                  <div className="flex-1 h-px" style={{ background: 'rgba(255,255,255,0.08)' }} />
                </div>

                {/* ── Demo role cards ── */}
                <div className="space-y-2">
                  {DEMO_ACCOUNTS.map((r, idx) => {
                    const active = activeRole === r.role && form.email === r.email;
                    return (
                      <div
                        key={idx}
                        onClick={() => fillRole(r)}
                        className="flex items-center justify-between px-3 py-2.5 rounded-xl cursor-pointer transition-all duration-200"
                        style={{
                          background:  active ? r.pill.bg  : 'rgba(255,255,255,0.03)',
                          border:      active ? `1px solid ${r.pill.border}` : '1px solid rgba(255,255,255,0.07)',
                          boxShadow:   active ? `0 2px 10px ${r.ring}` : 'none',
                        }}
                        onMouseEnter={e => { if (!active) e.currentTarget.style.background = 'rgba(255,255,255,0.06)'; }}
                        onMouseLeave={e => { if (!active) e.currentTarget.style.background = active ? r.pill.bg : 'rgba(255,255,255,0.03)'; }}
                      >
                        <div className="flex items-center gap-3">
                          <div
                            className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
                            style={{ background: r.gradient, boxShadow: active ? `0 0 10px ${r.ring}` : 'none' }}
                          >
                            <r.icon size={14} style={{ color: '#fff' }} />
                          </div>
                          <div>
                            <p className="text-xs font-bold text-white leading-none">{r.label}</p>
                            <p className="text-xs mt-0.5" style={{ color: 'rgba(255,255,255,0.35)' }}>
                              {r.email}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-1 text-xs" style={{ color: 'rgba(255,255,255,0.25)' }}>
                          <Globe size={11} />
                          <span>click to fill</span>
                        </div>
                      </div>
                    );
                  })}
                </div>

              </div>
            </div>

            {/* Footer note */}
            <p
              className="text-center text-xs mt-5 animate-fade-up delay-200"
              style={{ color: 'rgba(255,255,255,0.22)' }}
            >
              © 2024 Global Pathway University · All Rights Reserved
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
