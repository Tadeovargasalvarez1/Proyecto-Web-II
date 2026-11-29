// Mapa de rutas: públicas, con sesión, de estudiante y de instructor.
import { Route, Routes } from 'react-router-dom';
import MainLayout from '../layouts/MainLayout.jsx';
import ProtectedRoute from './ProtectedRoute.jsx';
import HomePage from '../pages/HomePage.jsx';
import LoginPage from '../pages/auth/LoginPage.jsx';
import RegisterPage from '../pages/auth/RegisterPage.jsx';
import ProfilePage from '../pages/account/ProfilePage.jsx';
import CatalogPage from '../pages/student/CatalogPage.jsx';
import CourseDetailPage from '../pages/student/CourseDetailPage.jsx';
import DashboardPage from '../pages/student/DashboardPage.jsx';
import LessonPage from '../pages/student/LessonPage.jsx';
import MyCoursesPage from '../pages/instructor/MyCoursesPage.jsx';
import CourseEditorPage from '../pages/instructor/CourseEditorPage.jsx';
import CoursePanelPage from '../pages/instructor/CoursePanelPage.jsx';
import NotFoundPage from '../pages/errors/NotFoundPage.jsx';

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        {/* Públicas */}
        <Route index element={<HomePage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<RegisterPage />} />
        <Route path="cursos" element={<CatalogPage />} />
        <Route path="cursos/:id" element={<CourseDetailPage />} />

        {/* Cualquier usuario con sesión */}
        <Route element={<ProtectedRoute />}>
          <Route path="perfil" element={<ProfilePage />} />
        </Route>

        {/* Estudiante */}
        <Route element={<ProtectedRoute role="student" />}>
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="cursos/:courseId/lecciones/:lessonId" element={<LessonPage />} />
        </Route>

        {/* Instructor */}
        <Route element={<ProtectedRoute role="instructor" />}>
          <Route path="instructor/cursos" element={<MyCoursesPage />} />
          <Route path="instructor/cursos/nuevo" element={<CourseEditorPage />} />
          <Route path="instructor/cursos/:id" element={<CourseEditorPage />} />
          <Route path="instructor/cursos/:id/panel" element={<CoursePanelPage />} />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
