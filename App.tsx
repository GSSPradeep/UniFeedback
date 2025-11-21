
import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Login } from './pages/Login';
import { Dashboard } from './pages/Dashboard';
import { FeedbackFormViewer } from './pages/FeedbackFormViewer';
import { FormList } from './pages/admin/FormList';
import { RoleConfigEditor } from './pages/admin/RoleConfigEditor';
import { UserManagement } from './pages/admin/UserManagement';
import { SystemBackup } from './pages/admin/SystemBackup';
import { UserProfile } from './pages/UserProfile';
import { RoleGuard } from './components/RoleGuard';
import { User, UserRole } from './types';
import { mockBackend } from './services/mockBackend';

const App = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    mockBackend.getCurrentUser().then(u => {
        setUser(u);
        setLoading(false);
    });
  }, []);

  if (loading) return <div className="h-screen w-screen flex items-center justify-center bg-slate-50 text-slate-400">Loading UniFeedback...</div>;

  return (
    <HashRouter>
      <Layout user={user} setUser={setUser}>
        <Routes>
          <Route path="/" element={user ? <Navigate to="/dashboard" /> : <Login setUser={setUser} />} />
          
          {/* Protected Dashboard */}
          <Route path="/dashboard" element={
            <RoleGuard user={user} allowedRoles={Object.values(UserRole)}>
                <Dashboard user={user!} />
            </RoleGuard>
          } />

          {/* Profile - All Authenticated Users */}
          <Route path="/profile" element={
            <RoleGuard user={user} allowedRoles={Object.values(UserRole)}>
                <UserProfile user={user!} setUser={setUser} />
            </RoleGuard>
          } />

          {/* Student Feedback Routes */}
          <Route path="/feedback/:id" element={
             <RoleGuard user={user} allowedRoles={[UserRole.Student]}>
                <FeedbackFormViewer />
             </RoleGuard>
          } />
          
          <Route path="/my-feedback" element={<Navigate to="/dashboard" />} />

          {/* Admin/Manager Routes */}
          <Route path="/forms" element={
              <RoleGuard user={user} allowedRoles={[UserRole.Admin, UserRole.HOD, UserRole.Principal, UserRole.Faculty]}>
                 <FormList />
              </RoleGuard>
          } />

          <Route path="/admin/users" element={
              <RoleGuard user={user} allowedRoles={[UserRole.Admin]}>
                  <UserManagement />
              </RoleGuard>
          } />

          <Route path="/admin/config" element={
              <RoleGuard user={user} allowedRoles={[UserRole.Admin]}>
                  <RoleConfigEditor />
              </RoleGuard>
          } />

          <Route path="/admin/backup" element={
              <RoleGuard user={user} allowedRoles={[UserRole.Admin]}>
                  <SystemBackup />
              </RoleGuard>
          } />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </Layout>
    </HashRouter>
  );
};

export default App;
