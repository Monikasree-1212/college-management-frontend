import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Menu, LogOut, User, Bell, ChevronDown, Search, Settings } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const ROLE_AVATAR = {
  admin:   { bg: 'linear-gradient(135deg,#7c3aed,#a855f7)', ring: 'rgba(168,85,247,0.5)' },
  faculty: { bg: 'linear-gradient(135deg,#1d4ed8,#3b82f6)', ring: 'rgba(59,130,246,0.5)' },
  student: { bg: 'linear-gradient(135deg,#059669,#10b981)', ring: 'rgba(16,185,129,0.5)' },
};

export default function Topbar({ onMenuClick, title }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropRef = useRef(null);
  const avatar = ROLE_AVATAR[user?.role] || ROLE_AVATAR.student;

  // Close dropdown on outside click
  useEffect(() => {
    const fn = (e) => { if (dropRef.current && !dropRef.current.contains(e.target)) setDropdownOpen(false); };
    document.addEventListener('mousedown', fn);
    return () => document.removeEventListener('mousedown', fn);
  }, []);

  const handleLogout = () => {
    logout();
    toast.success('Signed out successfully');
    navigate('/login');
  };

  return (
    <header
      className="h-16 flex items-center justify-between px-5 sticky top-0 z-10"
      style={{
        background: 'rgba(4,7,31,0.85)',
        backdropFilter: 'blur(28px)',
        WebkitBackdropFilter: 'blur(28px)',
        borderBottom: '1px solid rgba(201,162,39,0.14)',
        boxShadow: '0 2px 20px rgba(0,0,0,0.30)',
      }}
    >
      {/* Left */}
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="lg:hidden p-2 rounded-lg text-white/50 hover:text-white transition-colors"
          style={{ background: 'rgba(255,255,255,0.06)' }}
        >
          <Menu size={18} />
        </button>

        <div className="flex flex-col">
          <h1 className="text-sm font-semibold text-white leading-tight">{title}</h1>
          <p className="text-xs leading-none" style={{ color: 'rgba(201,162,39,0.75)' }}>
            Global Pathway University
          </p>
        </div>
      </div>

      {/* Right */}
      <div className="flex items-center gap-2">

        {/* Search — hidden on small screens */}
        <div
          className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-xl mr-1"
          style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.10)' }}
        >
          <Search size={13} className="text-white/30" />
          <input
            className="bg-transparent text-xs text-white placeholder-white/25 outline-none w-32"
            placeholder="Quick search…"
          />
        </div>

        {/* Notification bell */}
        <button
          className="relative p-2.5 rounded-xl text-white/45 hover:text-white transition-all"
          style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.09)' }}
        >
          <Bell size={16} />
          <span
            className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full"
            style={{ background: '#c9a227', boxShadow: '0 0 6px #c9a227' }}
          />
        </button>

        {/* User dropdown */}
        <div className="relative" ref={dropRef}>
          <button
            onClick={() => setDropdownOpen(o => !o)}
            className="flex items-center gap-2.5 pl-1 pr-3 py-1.5 rounded-xl transition-all"
            style={{
              background: dropdownOpen ? 'rgba(255,255,255,0.09)' : 'rgba(255,255,255,0.05)',
              border: '1px solid rgba(255,255,255,0.09)',
            }}
          >
            <div
              className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold"
              style={{ background: avatar.bg, boxShadow: `0 0 0 2px ${avatar.ring}` }}
            >
              {user?.name?.[0]?.toUpperCase()}
            </div>
            <div className="hidden sm:block text-left">
              <p className="text-xs font-semibold text-white leading-none">{user?.name?.split(' ')[0]}</p>
              <p className="text-xs capitalize mt-0.5" style={{ color: 'rgba(201,162,39,0.70)' }}>{user?.role}</p>
            </div>
            <ChevronDown
              size={13}
              className={`text-white/35 transition-transform duration-200 ${dropdownOpen ? 'rotate-180' : ''}`}
            />
          </button>

          {dropdownOpen && (
            <div
              className="absolute right-0 mt-2 w-56 rounded-2xl py-1.5 z-50 animate-fade-in"
              style={{
                background: 'rgba(4,7,31,0.97)',
                backdropFilter: 'blur(28px)',
                border: '1px solid rgba(201,162,39,0.22)',
                boxShadow: '0 20px 48px rgba(0,0,0,0.65)',
              }}
            >
              {/* User info */}
              <div className="px-4 py-3" style={{ borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
                <div className="flex items-center gap-3">
                  <div
                    className="w-9 h-9 rounded-full flex items-center justify-center text-white font-bold text-sm shrink-0"
                    style={{ background: avatar.bg }}
                  >
                    {user?.name?.[0]?.toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-white truncate">{user?.name}</p>
                    <p className="text-xs text-white/40 truncate">{user?.email}</p>
                  </div>
                </div>
              </div>

              <div className="py-1">
                <button
                  onClick={() => { navigate(`/${user.role}/profile`); setDropdownOpen(false); }}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-white/65 hover:text-white hover:bg-white/5 transition-all"
                >
                  <User size={14} /> My Profile
                </button>
                <button
                  onClick={() => setDropdownOpen(false)}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-white/65 hover:text-white hover:bg-white/5 transition-all"
                >
                  <Settings size={14} /> Settings
                </button>
              </div>

              <div style={{ borderTop: '1px solid rgba(255,255,255,0.07)' }} className="py-1">
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-400 hover:text-red-300 transition-all"
                  style={{ background: 'transparent' }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(220,38,38,0.08)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                >
                  <LogOut size={14} /> Sign Out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
