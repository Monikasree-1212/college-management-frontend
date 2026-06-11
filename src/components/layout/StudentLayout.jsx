import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Calendar, Award,
  DollarSign, Bell, User,
  GraduationCap, Globe, BookOpen,
} from 'lucide-react';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import usePageTitle from '../../hooks/usePageTitle';

/* ── Nav & title maps (routing unchanged) ── */
const NAV = [
  { to: '/student',               icon: LayoutDashboard, label: 'Dashboard'     },
  { to: '/student/attendance',    icon: Calendar,        label: 'Attendance'    },
  { to: '/student/results',       icon: Award,           label: 'Results'       },
  { to: '/student/fees',          icon: DollarSign,      label: 'Fees'          },
  { to: '/student/announcements', icon: Bell,            label: 'Announcements' },
  { to: '/student/profile',       icon: User,            label: 'Profile'       },
];

const TITLES = {
  '/student':               'Dashboard',
  '/student/attendance':    'My Attendance',
  '/student/results':       'Exam Results',
  '/student/fees':          'Fee Status',
  '/student/announcements': 'Announcements',
  '/student/profile':       'My Profile',
};

/* ── Campus strip ── */
function CampusStrip({ pathname }) {
  const title  = TITLES[pathname] || 'Student Portal';
  const isHome = pathname === '/student';

  return (
    <div
      className="relative w-full overflow-hidden shrink-0"
      style={{ height: isHome ? 110 : 72 }}
    >
      {/* Campus background image — different crop for variety */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            "url('https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=1600&q=80')",
          backgroundSize: 'cover',
          backgroundPosition: 'center 40%',
        }}
      />

      {/* Dark navy gradient overlay */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(to right, rgba(4,7,31,0.96) 25%, rgba(5,60,40,0.78) 60%, rgba(4,7,31,0.70) 100%)',
        }}
      />

      {/* Green-tinted shimmer layer — gives student portal a distinct feel */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(135deg, rgba(5,150,105,0.08) 0%, transparent 60%)',
        }}
      />

      {/* Gold bottom border */}
      <div
        className="absolute bottom-0 left-0 right-0"
        style={{
          height: 1,
          background:
            'linear-gradient(90deg, transparent 0%, rgba(201,162,39,0.55) 40%, rgba(201,162,39,0.55) 60%, transparent 100%)',
        }}
      />

      {/* Strip content */}
      <div className="relative z-10 h-full flex items-center px-6 gap-4">

        {/* University logo mark */}
        <div
          className="shrink-0 rounded-xl flex items-center justify-center"
          style={{
            width: 36,
            height: 36,
            background: 'linear-gradient(135deg, #b8901f, #ffca28)',
            boxShadow: '0 0 16px rgba(201,162,39,0.45)',
          }}
        >
          <GraduationCap size={17} style={{ color: '#04071f' }} />
        </div>

        {/* University name + breadcrumb */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5 flex-wrap">
            <p
              className="font-bold text-white text-sm leading-none"
              style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
            >
              Global Pathway University
            </p>

            {/* Student portal pill */}
            <span
              className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold"
              style={{
                background: 'rgba(16,185,129,0.15)',
                border: '1px solid rgba(16,185,129,0.35)',
                color: '#6ee7b7',
              }}
            >
              <BookOpen size={9} /> Student Portal
            </span>
          </div>

          {/* Breadcrumb */}
          <div
            className="flex items-center gap-1.5 text-xs"
            style={{ color: 'rgba(255,255,255,0.42)' }}
          >
            <Globe size={10} style={{ color: '#c9a227' }} />
            <span style={{ color: '#c9a227' }}>Student</span>
            <span style={{ color: 'rgba(255,255,255,0.25)' }}>/</span>
            <span className="font-medium" style={{ color: 'rgba(255,255,255,0.72)' }}>
              {title}
            </span>
          </div>
        </div>

        {/* Academic year — only on dashboard, hidden on mobile */}
        {isHome && (
          <div className="hidden md:flex flex-col items-end shrink-0">
            <p
              className="text-xs font-semibold"
              style={{ color: 'rgba(201,162,39,0.72)' }}
            >
              Academic Year
            </p>
            <p className="text-sm font-bold text-white">2024 – 2025</p>
          </div>
        )}
      </div>
    </div>
  );
}

/* ── Layout ── */
export default function StudentLayout() {
  const [open, setOpen] = useState(false);
  const { pathname }    = useLocation();
  usePageTitle(TITLES[pathname] || 'Student Portal');

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Sidebar — role="student" gives green dot + Student Portal label */}
      <Sidebar navItems={NAV} open={open} onClose={() => setOpen(false)} role="student" />

      <div className="flex-1 flex flex-col lg:ml-64 overflow-hidden">
        {/* Topbar — hamburger + search + notifications + user menu */}
        <Topbar onMenuClick={() => setOpen(true)} title={TITLES[pathname] || 'Student'} />

        {/* Campus image strip below topbar */}
        <CampusStrip pathname={pathname} />

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-5 lg:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
