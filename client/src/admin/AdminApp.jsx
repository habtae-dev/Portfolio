import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from '../context/AuthContext';
import { ConfirmProvider, LoadingBlock } from './ui';
import AdminLayout from './AdminLayout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import ProfileEditor from './pages/ProfileEditor';
import ProjectsAdmin from './pages/ProjectsAdmin';
import SkillsAdmin from './pages/SkillsAdmin';
import ExperienceAdmin from './pages/ExperienceAdmin';
import MessagesInbox from './pages/MessagesInbox';
import LocaleManager from './pages/LocaleManager';

function RequireAuth({ children }) {
  const { user, ready } = useAuth();
  const location = useLocation();
  if (!ready) return <div className="container-x"><LoadingBlock /></div>;
  if (!user) return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;
  return children;
}

export default function AdminApp() {
  return (
    <AuthProvider>
      <ConfirmProvider>
        <div className="min-h-screen bg-stone-50/70">
          <Routes>
            <Route path="login" element={<Login />} />
            <Route element={<RequireAuth><AdminLayout /></RequireAuth>}>
              <Route index element={<Dashboard />} />
              <Route path="profile" element={<ProfileEditor />} />
              <Route path="projects" element={<ProjectsAdmin />} />
              <Route path="skills" element={<SkillsAdmin />} />
              <Route path="experience" element={<ExperienceAdmin />} />
              <Route path="messages" element={<MessagesInbox />} />
              <Route path="languages" element={<LocaleManager />} />
            </Route>
            <Route path="*" element={<Navigate to="/admin" replace />} />
          </Routes>
        </div>
      </ConfirmProvider>
    </AuthProvider>
  );
}
