import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { LayoutDashboard, Calendar, FileText, Bell, Users, User } from 'lucide-react';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import usePageTitle from '../../hooks/usePageTitle';

const NAV = [
  { to: '/faculty',               icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/faculty/attendance',    icon: Calendar,        label: 'Attendance' },
  { to: '/faculty/exams',         icon: FileText,        label: 'Exams & Marks' },
  { to: '/faculty/students',      icon: Users,           label: 'My Students' },
  { to: '/faculty/announcements', icon: Bell,            label: 'Announcements' },
  { to: '/faculty/profile',       icon: User,            label: 'Profile' },
];
const TITLES = {
  '/faculty': 'Dashboard', '/faculty/attendance': 'Mark Attendance',
  '/faculty/exams': 'Exams & Marks', '/faculty/students': 'My Students',
  '/faculty/announcements': 'Announcements', '/faculty/profile': 'My Profile',
};
export default function FacultyLayout() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  usePageTitle(TITLES[pathname] || 'Faculty Portal');
  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar navItems={NAV} open={open} onClose={() => setOpen(false)} role="faculty" />
      <div className="flex-1 flex flex-col lg:ml-64 overflow-hidden">
        <Topbar onMenuClick={() => setOpen(true)} title={TITLES[pathname] || 'Faculty'} />
        <main className="flex-1 overflow-y-auto p-5 lg:p-6"><Outlet /></main>
      </div>
    </div>
  );
}
