import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { PrototypeProvider } from './context/PrototypeStore';
import { AppShell } from './components/layout/AppShell';

import { LandingPage } from './pages/public/LandingPage';
import { LoginPage } from './pages/public/LoginPage';
import { ContactUsPage } from './pages/public/ContactUsPage';

import { StudentDashboard } from './pages/student/StudentDashboard';
import { StudentSubjectsPage } from './pages/student/StudentSubjectsPage';
import { StudentProgressPage } from './pages/student/StudentProgressPage';
import { StudentExamsHub } from './pages/student/StudentExamsHub';
import { StudentExamTakePage } from './pages/student/StudentExamTakePage';
import { StudentExamResultPage } from './pages/student/StudentExamResultPage';
import { StudentNotesPage } from './pages/student/StudentNotesPage';
import { StudentPastQuestionsPage } from './pages/student/StudentPastQuestionsPage';
import { StudentAttendancePage } from './pages/student/StudentAttendancePage';
import { StudentProfilePage } from './pages/student/StudentProfilePage';

import { TeacherDashboard } from './pages/teacher/TeacherDashboard';
import { TeacherSubjectsPage } from './pages/teacher/TeacherSubjectsPage';
import { TeacherSubjectWorkspace } from './pages/teacher/TeacherSubjectWorkspace';
import { TeacherStudentsPage } from './pages/teacher/TeacherStudentsPage';
import { TeacherStudentProfileView } from './pages/teacher/TeacherStudentProfileView';
import { TeacherExamCreatorPage } from './pages/teacher/TeacherExamCreatorPage';
import { TeacherGradingPage } from './pages/teacher/TeacherGradingPage';
import { TeacherPastQuestionsPage } from './pages/teacher/TeacherPastQuestionsPage';
import { TeacherAttendancePage } from './pages/teacher/TeacherAttendancePage';
import { TeacherAnalyticsPage } from './pages/teacher/TeacherAnalyticsPage';
import { TeacherSettingsPage } from './pages/teacher/TeacherSettingsPage';

import { LeaderboardPage } from './pages/shared/LeaderboardPage';
import { AchievementsPage } from './pages/shared/AchievementsPage';
import { AdminConsolePage } from './pages/admin/AdminConsolePage';

export function App() {
  return (
    <ThemeProvider>
      <PrototypeProvider>
        <BrowserRouter>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/contact" element={<ContactUsPage />} />

            {/* Isolated Student Portal */}
            <Route path="/student" element={<AppShell role="student" />}>
              <Route index element={<Navigate to="dashboard" replace />} />
              <Route path="dashboard" element={<StudentDashboard />} />
              <Route path="subjects" element={<StudentSubjectsPage />} />
              <Route path="progress" element={<StudentProgressPage />} />
              <Route path="exams" element={<StudentExamsHub />} />
              <Route path="exams/:examId/take" element={<StudentExamTakePage />} />
              <Route path="exams/:examId/result" element={<StudentExamResultPage />} />
              <Route path="past-questions" element={<StudentPastQuestionsPage />} />
              <Route path="notes" element={<StudentNotesPage />} />
              <Route path="attendance" element={<StudentAttendancePage />} />
              <Route path="leaderboard" element={<LeaderboardPage role="student" />} />
              <Route path="achievements" element={<AchievementsPage role="student" />} />
              <Route path="profile" element={<StudentProfilePage />} />
            </Route>

            {/* Isolated Teacher Portal */}
            <Route path="/teacher" element={<AppShell role="teacher" />}>
              <Route index element={<Navigate to="dashboard" replace />} />
              <Route path="dashboard" element={<TeacherDashboard />} />
              <Route path="subjects" element={<TeacherSubjectsPage />} />
              <Route path="subjects/:courseId" element={<TeacherSubjectWorkspace />} />
              <Route path="students" element={<TeacherStudentsPage />} />
              <Route path="students/:studentId" element={<TeacherStudentProfileView />} />
              <Route path="assessments" element={<TeacherExamCreatorPage />} />
              <Route path="assessments/new" element={<TeacherExamCreatorPage />} />
              <Route path="grading" element={<TeacherGradingPage />} />
              <Route path="past-questions" element={<TeacherPastQuestionsPage />} />
              <Route path="attendance" element={<TeacherAttendancePage />} />
              <Route path="analytics" element={<TeacherAnalyticsPage />} />
              <Route path="leaderboard" element={<LeaderboardPage role="teacher" />} />
              <Route path="achievements" element={<AchievementsPage role="teacher" />} />
              <Route path="settings" element={<TeacherSettingsPage />} />
            </Route>

            {/* Detached Administration Route */}
            <Route path="/admin" element={<AdminConsolePage />} />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </PrototypeProvider>
    </ThemeProvider>
  );
}

export default App;