import { NavLink } from 'react-router-dom';
import { GraduationCap, X, Globe } from 'lucide-react';

const ROLE_META = {
  admin:   { label: 'Admin Panel',     dot: '#c084fc' },
  faculty: { label: 'Faculty Portal',  dot: '#60a5fa' },
  student: { label: 'Student Portal',  dot: '#34d399' },
};

export default function Sidebar({ navItems, open, onClose, role }) {
  const meta = ROLE_META[role] || { label: 'Portal', dot: '#c9a227' };

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-20 lg:hidden"
          style={{ background: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(4px)' }}
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed top-0 left-0 h-full w-64 z-30 flex flex-col transition-transform duration-300
          ${open ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0`}
        style={{
          background: 'linear-gradient(180deg, rgba(4,7,31,0.97) 0%, rgba(8,14,59,0.95) 100%)',
          backdropFilter: 'blur(30px)',
          borderRight: '1px solid rgba(201,162,39,0.18)',
          boxShadow: '4px 0 32px rgba(0,0,0,0.5)',
        }}
      >
        {/* ── Logo ── */}
        <div
          className="px-5 pt-5 pb-4 flex items-center justify-between"
          style={{ borderBottom: '1px solid rgba(255,255,255,0.07)' }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
              style={{
                background: 'linear-gradient(135deg,#b8901f,#ffca28)',
                boxShadow: '0 0 16px rgba(201,162,39,0.45)',
              }}
            >
              <GraduationCap size={20} className="text-navy-900" />
            </div>
            <div className="min-w-0">
              <p className="font-display font-bold text-white text-sm leading-tight truncate">
                Global Pathway
              </p>
              <p className="text-xs font-semibold truncate" style={{ color: '#c9a227' }}>
                University
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="lg:hidden p-1.5 rounded-lg text-white/40 hover:text-white transition-colors shrink-0"
          >
            <X size={16} />
          </button>
        </div>

        {/* Role pill */}
        <div className="px-4 py-3">
          <div
            className="flex items-center gap-2 px-3 py-2 rounded-lg"
            style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}
          >
            <span className="w-2 h-2 rounded-full shrink-0" style={{ background: meta.dot, boxShadow: `0 0 6px ${meta.dot}` }} />
            <span className="text-xs font-semibold text-white/60">{meta.label}</span>
          </div>
        </div>

        <div className="gold-line mx-4 mb-3" />

        {/* ── Nav ── */}
        <nav className="flex-1 px-3 space-y-0.5 overflow-y-auto">
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to.split('/').length === 2}
              className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}
            >
              <Icon size={16} className="shrink-0" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        {/* ── Bottom info ── */}
        <div className="px-4 pb-5 pt-3" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
          <div
            className="rounded-xl p-3"
            style={{ background: 'rgba(201,162,39,0.07)', border: '1px solid rgba(201,162,39,0.18)' }}
          >
            <div className="flex items-center gap-2 mb-1">
              <Globe size={12} style={{ color: '#c9a227' }} />
              <p className="text-xs font-bold" style={{ color: '#c9a227' }}>NAAC A++ · NBA Accredited</p>
            </div>
            <p className="text-white/35 text-xs">Established 1999 · Est. 2024–25</p>
          </div>
        </div>
      </aside>
    </>
  );
}
