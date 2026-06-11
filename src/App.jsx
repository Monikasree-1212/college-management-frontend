import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';

import Login from './pages/Login';
import ForgotPassword from './pages/ForgotPassword';
import LandingPage from './pages/landing/LandingPage';

import AdminLayout from './components/layout/AdminLayout';
import AdminDashboard from './pages/admin/Dashboard';
import AdminStudents from './pages/admin/Students';
import AdminFaculty from './pages/admin/Faculty';
import AdminCourses from './pages/admin/Courses';
import AdminDepartments from './pages/admin/Departments';
import AdminExams from './pages/admin/Exams';
import AdminFees from './pages/admin/Fees';
import AdminAnnouncements from './pages/admin/Announcements';

import StudentLayout from './components/layout/StudentLayout';
import StudentDashboard from './pages/student/Dashboard';
import StudentAttendance from './pages/student/Attendance';
import StudentResults from './pages/student/Results';
import StudentFees from './pages/student/Fees';
import StudentAnnouncements from './pages/student/Announcements';
import StudentProfile from './pages/student/Profile';

import FacultyLayout from './components/layout/FacultyLayout';
import FacultyDashboard from './pages/faculty/Dashboard';
import FacultyAttendance from './pages/faculty/Attendance';
import FacultyExams from './pages/faculty/Exams';
import FacultyAnnouncements from './pages/faculty/Announcements';
import FacultyStudents from './pages/faculty/Students';
import FacultyProfile from './pages/faculty/Profile';

const PrivateRoute = ({ children, roles }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="flex items-center justify-center h-screen"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div></div>;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/login" replace />;
  return children;
};

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Toaster position="top-right" />
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<Login />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />

            {/* Admin */}
            <Route path="/admin" element={<PrivateRoute roles={['admin']}><AdminLayout /></PrivateRoute>}>
              <Route index element={<AdminDashboard />} />
              <Route path="students" element={<AdminStudents />} />
              <Route path="faculty" element={<AdminFaculty />} />
              <Route path="courses" element={<AdminCourses />} />
              <Route path="departments" element={<AdminDepartments />} />
              <Route path="exams" element={<AdminExams />} />
              <Route path="fees" element={<AdminFees />} />
              <Route path="announcements" element={<AdminAnnouncements />} />
            </Route>

            {/* Student */}
            <Route path="/student" element={<PrivateRoute roles={['student']}><StudentLayout /></PrivateRoute>}>
              <Route index element={<StudentDashboard />} />
              <Route path="attendance" element={<StudentAttendance />} />
              <Route path="results" element={<StudentResults />} />
              <Route path="fees" element={<StudentFees />} />
              <Route path="announcements" element={<StudentAnnouncements />} />
              <Route path="profile" element={<StudentProfile />} />
            </Route>

            {/* Faculty */}
            <Route path="/faculty" element={<PrivateRoute roles={['faculty']}><FacultyLayout /></PrivateRoute>}>
              <Route index element={<FacultyDashboard />} />
              <Route path="attendance" element={<FacultyAttendance />} />
              <Route path="exams" element={<FacultyExams />} />
              <Route path="announcements" element={<FacultyAnnouncements />} />
              <Route path="students" element={<FacultyStudents />} />
              <Route path="profile" element={<FacultyProfile />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
