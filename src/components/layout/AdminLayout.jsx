import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Users, UserCheck, BookOpen,
  Building, FileText, DollarSign, Bell,
  GraduationCap, Globe, Shield,
} from 'lucide-react';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import usePageTitle from '../../hooks/usePageTitle';

const NAV = [
  { to: '/admin',               icon: LayoutDashboard, label: 'Dashboard'      },
  { to: '/admin/students',      icon: Users,           label: 'Students'       },
  { to: '/admin/faculty',       icon: UserCheck,       label: 'Faculty'        },
  { to: '/admin/courses',       icon: BookOpen,        label: 'Courses'        },
  { to: '/admin/departments',   icon: Building,        label: 'Departments'    },
  { to: '/admin/exams',         icon: FileText,        label: 'Exams & Results'},
  { to: '/admin/fees',          icon: DollarSign,      label: 'Fees'           },
  { to: '/admin/announcements', icon: Bell,            label: 'Announcements'  },
];

const TITLES = {
  '/admin':               'Dashboard',
  '/admin/students':      'Students',
  '/admin/faculty':       'Faculty',
  '/admin/courses':       'Courses',
  '/admin/departments':   'Departments',
  '/admin/exams':         'Exams & Results',
  '/admin/fees':          'Fee Management',
  '/admin/announcements': 'Announcements',
};

/* ── Campus strip shown at the very top of the main area ── */
function CampusStrip({ pathname }) {
  const title  = TITLES[pathname] || 'Admin Panel';
  const isHome = pathname === '/admin';

  return (
    <div
      className="relative w-full overflow-hidden shrink-0"
      style={{ height: isHome ? 110 : 72 }}
    >
      {/* Campus image */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            "url('https://images.unsplash.com/photo-1562774053-701939374585?w=1600&q=80')",
          backgroundSize:  'cover',
          backgroundPosition: 'center 35%',
        }}
      />

      {/* Dark gradient overlay */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(to right, rgba(4,7,31,0.96) 30%, rgba(8,14,59,0.82) 65%, rgba(4,7,31,0.65) 100%)',
        }}
      />

      {/* Gold bottom border */}
      <div
        className="absolute bottom-0 left-0 right-0"
        style={{
          height: 1,
          background:
            'linear-gradient(90deg, transparent 0%, rgba(201,162,39,0.6) 40%, rgba(201,162,39,0.6) 60%, transparent 100%)',
        }}
      />

      {/* Content */}
      <div className="relative z-10 h-full flex items-center px-6 gap-4">
        {/* University logo mark */}
        <div
          className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
          style={{
            background:    'linear-gradient(135deg,#b8901f,#ffca28)',
            boxShadow:     '0 0 18px rgba(201,162,39,0.50)',
          }}
        >
          <GraduationCap size={18} className="text-navy-900" />
        </div>

        <div className="flex-1 min-w-0">
          {/* University name */}
          <div className="flex items-center gap-2 mb-0.5">
            <p
              className="font-display font-bold text-white text-sm leading-none"
            >
              Global Pathway University
            </p>
            {/* Accreditation pill */}
            <span
              className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold"
              style={{
                background: 'rgba(201,162,39,0.15)',
                border:     '1px solid rgba(201,162,39,0.35)',
                color:      '#ffd54f',
              }}
            >
              <Shield size={9} /> NAAC A++
            </span>
          </div>

          {/* Breadcrumb */}
          <div className="flex items-center gap-1.5 text-xs" style={{ color: 'rgba(255,255,255,0.45)' }}>
            <Globe size={10} style={{ color: '#c9a227' }} />
            <span style={{ color: '#c9a227' }}>Admin</span>
            <span>/</span>
            <span className="text-white/70 font-medium">{title}</span>
          </div>
        </div>

        {isHome && (
          <div className="hidden md:block text-right">
            <p className="text-xs font-semibold" style={{ color: 'rgba(201,162,39,0.75)' }}>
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
export default function AdminLayout() {
  const [open, setOpen]   = useState(false);
  const { pathname }      = useLocation();
  usePageTitle(TITLES[pathname] || 'Admin Panel');

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar navItems={NAV} open={open} onClose={() => setOpen(false)} role="admin" />

      <div className="flex-1 flex flex-col lg:ml-64 overflow-hidden">
        {/* Topbar (hamburger + user menu) */}
        <Topbar onMenuClick={() => setOpen(true)} title={TITLES[pathname] || 'Admin'} />

        {/* Campus strip below topbar */}
        <CampusStrip pathname={pathname} />

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-5 lg:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
