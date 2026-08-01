import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useSession } from './context/SessionContext';
import RouteErrorBoundary from './components/RouteErrorBoundary';
import AppLayout from './components/AppLayout';
import TeacherLayout from './components/TeacherLayout';
import Header from './components/Header';
import TeacherHeader from './components/TeacherHeader';

import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import LearnPage from './pages/LearnPage';
import PracticePage from './pages/PracticePage';
import PracticeSetupPage from './pages/PracticeSetupPage';
import PracticePortalPage from './pages/PracticePortalPage';
import PracticeResultPage from './pages/PracticeResultPage';
import AssessmentsPage from './pages/AssessmentsPage';
import AssessmentInstructionsPage from './pages/AssessmentInstructionsPage';
import AssessmentPortalPage from './pages/AssessmentPortalPage';
import AssessmentResultPage from './pages/AssessmentResultPage';
import NotificationsPage from './pages/NotificationsPage';
import ProfilePage from './pages/ProfilePage';
import TeacherHelpPage from './pages/TeacherHelpPage';
import NotFoundPage from './pages/NotFoundPage';

import CourseLearningPage from './pages/student/CourseLearningPage';
import MathAIPage from './pages/student/MathAIPage';
import GraphMatchingPage from './pages/student/funTools/GraphMatchingPage';
import MistakeNotebookPage from './pages/student/funTools/MistakeNotebookPage';
import FormulaLibraryPage from './pages/student/funTools/FormulaLibraryPage';
import StepArrangementPage from './pages/student/funTools/StepArrangementPage';
import ErrorDetectionPage from './pages/student/funTools/ErrorDetectionPage';
import CourseLevelsPage from './pages/student/funTools/CourseLevelsPage';

import TeacherDashboardPage from './pages/teacher/TeacherDashboardPage';
import TeacherCoursesPage from './pages/teacher/TeacherCoursesPage';
import TeacherEditCoursesPage from './pages/teacher/TeacherEditCoursesPage';
import TeacherCourseEditorPage from './pages/teacher/TeacherCourseEditorPage';
import TeacherCreateCoursePage from './pages/teacher/TeacherCreateCoursePage';
import TeacherAssessmentQuestionsPage from './pages/teacher/TeacherAssessmentQuestionsPage';
import TeacherCourseDetailsPage from './pages/teacher/TeacherCourseDetailsPage';
import TeacherSetDetailsPage from './pages/teacher/TeacherSetDetailsPage';
import TeacherSetEditorPage from './pages/teacher/TeacherSetEditorPage';
import TeacherAssessmentCreatePage from './pages/teacher/TeacherAssessmentCreatePage';
import TeacherStudentsPage from './pages/teacher/TeacherStudentsPage';
import TeacherLeaderboardPage from './pages/teacher/TeacherLeaderboardPage';
import TeacherProfilePage from './pages/teacher/TeacherProfilePage';

function currentRole(session) {
  return session && session.role === 'teacher' ? 'teacher' : 'student';
}

function RequireRole({ role, children }) {
  const { session } = useSession();
  if (!session) return <Navigate to="/login" replace />;
  if (role !== currentRole(session)) {
    return <Navigate to={role === 'student' ? '/teacher/dashboard' : '/student/dashboard'} replace />;
  }
  return children;
}

function homeFor(session) {
  return currentRole(session) === 'teacher' ? '/teacher/dashboard' : '/student/dashboard';
}

function AlreadyAuthed({ children }) {
  const { session } = useSession();
  if (session) return <Navigate to={homeFor(session)} replace />;
  return children;
}

function NotFoundGate() {
  const { session } = useSession();
  const HeaderComponent = currentRole(session) === 'teacher' ? TeacherHeader : Header;
  return (
    <div className="app-shell">
      <HeaderComponent />
      <main className="page-content">
        <NotFoundPage />
      </main>
    </div>
  );
}

function App() {
  const location = useLocation();
  return (
    <RouteErrorBoundary key={location.pathname}>
      <Routes>
      <Route
        path="/"
        element={
          <RequireRole role="student">
            <Navigate to="/student/dashboard" replace />
          </RequireRole>
        }
      />

      <Route
        path="/login"
        element={
          <AlreadyAuthed>
            <LoginPage />
          </AlreadyAuthed>
        }
      />

      {/* Standalone full-screen session pages (no app header/nav) */}
      <Route
        path="/student/practice/session/:courseId"
        element={
          <RequireRole role="student">
            <PracticePortalPage />
          </RequireRole>
        }
      />
      <Route
        path="/student/assessments/:assessmentId/session"
        element={
          <RequireRole role="student">
            <AssessmentPortalPage />
          </RequireRole>
        }
      />

      {/* Shared student layout with header + navigation */}
      <Route element={<AppLayout />}>
        <Route
          path="/student/dashboard"
          element={
            <RequireRole role="student">
              <DashboardPage />
            </RequireRole>
          }
        />
        <Route
          path="/student/learn"
          element={
            <RequireRole role="student">
              <LearnPage />
            </RequireRole>
          }
        />
        <Route
          path="/student/learn/:courseId"
          element={
            <RequireRole role="student">
              <CourseLearningPage />
            </RequireRole>
          }
        />
        <Route
          path="/student/mathai"
          element={
            <RequireRole role="student">
              <MathAIPage />
            </RequireRole>
          }
        />
        <Route
          path="/student/fun-tools/graph-matching"
          element={
            <RequireRole role="student">
              <GraphMatchingPage />
            </RequireRole>
          }
        />
        <Route
          path="/student/fun-tools/mistake-notebook"
          element={
            <RequireRole role="student">
              <MistakeNotebookPage />
            </RequireRole>
          }
        />
        <Route
          path="/student/fun-tools/formula-library"
          element={
            <RequireRole role="student">
              <FormulaLibraryPage />
            </RequireRole>
          }
        />
        <Route
          path="/student/fun-tools/step-arrangement"
          element={
            <RequireRole role="student">
              <StepArrangementPage />
            </RequireRole>
          }
        />
        <Route
          path="/student/fun-tools/error-detection"
          element={
            <RequireRole role="student">
              <ErrorDetectionPage />
            </RequireRole>
          }
        />
        <Route
          path="/student/fun-tools/course-levels"
          element={
            <RequireRole role="student">
              <CourseLevelsPage />
            </RequireRole>
          }
        />
        <Route
          path="/student/practice"
          element={
            <RequireRole role="student">
              <PracticePage />
            </RequireRole>
          }
        />
        <Route
          path="/student/practice/setup/:courseId"
          element={
            <RequireRole role="student">
              <PracticeSetupPage />
            </RequireRole>
          }
        />
        <Route
          path="/student/practice/result"
          element={
            <RequireRole role="student">
              <PracticeResultPage />
            </RequireRole>
          }
        />
        <Route
          path="/student/assessments"
          element={
            <RequireRole role="student">
              <AssessmentsPage />
            </RequireRole>
          }
        />
        <Route
          path="/student/assessments/:assessmentId/instructions"
          element={
            <RequireRole role="student">
              <AssessmentInstructionsPage />
            </RequireRole>
          }
        />
        <Route
          path="/student/assessments/:assessmentId/result"
          element={
            <RequireRole role="student">
              <AssessmentResultPage />
            </RequireRole>
          }
        />
        <Route
          path="/student/notifications"
          element={
            <RequireRole role="student">
              <NotificationsPage />
            </RequireRole>
          }
        />
        <Route
          path="/student/profile"
          element={
            <RequireRole role="student">
              <ProfilePage />
            </RequireRole>
          }
        />
        <Route
          path="/student/teacher-help"
          element={
            <RequireRole role="student">
              <TeacherHelpPage />
            </RequireRole>
          }
        />
      </Route>

      {/* Teacher layout with header + navigation */}
      <Route element={<TeacherLayout />}>
        <Route
          path="/teacher/dashboard"
          element={
            <RequireRole role="teacher">
              <TeacherDashboardPage />
            </RequireRole>
          }
        />
        <Route
          path="/teacher/courses"
          element={
            <RequireRole role="teacher">
              <TeacherCoursesPage />
            </RequireRole>
          }
        />
        <Route
          path="/teacher/courses/edit"
          element={
            <RequireRole role="teacher">
              <TeacherEditCoursesPage />
            </RequireRole>
          }
        />
        <Route
          path="/teacher/courses/create"
          element={
            <RequireRole role="teacher">
              <TeacherCreateCoursePage />
            </RequireRole>
          }
        />
        <Route
          path="/teacher/courses/:courseId/assessment-questions"
          element={
            <RequireRole role="teacher">
              <TeacherAssessmentQuestionsPage />
            </RequireRole>
          }
        />
        <Route
          path="/teacher/courses/:courseId/edit"
          element={
            <RequireRole role="teacher">
              <TeacherCourseEditorPage />
            </RequireRole>
          }
        />
        <Route
          path="/teacher/courses/:courseId"
          element={
            <RequireRole role="teacher">
              <TeacherCourseDetailsPage />
            </RequireRole>
          }
        />
        <Route
          path="/teacher/courses/:courseId/sets/:setId"
          element={
            <RequireRole role="teacher">
              <TeacherSetDetailsPage />
            </RequireRole>
          }
        />
        <Route
          path="/teacher/courses/:courseId/sets/:setId/edit"
          element={
            <RequireRole role="teacher">
              <TeacherSetEditorPage />
            </RequireRole>
          }
        />
        <Route
          path="/teacher/courses/:courseId/sets/:setId/assessments/create"
          element={
            <RequireRole role="teacher">
              <TeacherAssessmentCreatePage />
            </RequireRole>
          }
        />
        <Route
          path="/teacher/students"
          element={
            <RequireRole role="teacher">
              <TeacherStudentsPage />
            </RequireRole>
          }
        />
        <Route
          path="/teacher/leaderboard"
          element={
            <RequireRole role="teacher">
              <TeacherLeaderboardPage />
            </RequireRole>
          }
        />
        <Route
          path="/teacher/profile"
          element={
            <RequireRole role="teacher">
              <TeacherProfilePage />
            </RequireRole>
          }
        />
      </Route>

      <Route path="*" element={<NotFoundGate />} />
      </Routes>
    </RouteErrorBoundary>
  );
}

export default App;
