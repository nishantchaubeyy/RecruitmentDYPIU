import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';

// Layouts
import { PublicLayout } from './layouts/PublicLayout';
import { ApplicantLayout } from './layouts/ApplicantLayout';
import { AdminLayout } from './layouts/AdminLayout';
import { ProtectedRoute } from './components/common/ProtectedRoute';

// Public Pages
import { HomePage } from './pages/public/HomePage';
import { CareersPage } from './pages/public/CareersPage';
import { TeachingPositionsPage } from './pages/public/TeachingPositionsPage';
import { NonTeachingPositionsPage } from './pages/public/NonTeachingPositionsPage';
import { JobDetailsPage } from './pages/public/JobDetailsPage';
import { TrackApplicationPage } from './pages/public/TrackApplicationPage';
import { AboutPage } from './pages/public/AboutPage';
import { ContactPage } from './pages/public/ContactPage';

// Applicant Auth & Workspace Pages
import { LoginPage } from './pages/applicant/LoginPage';
import { RegisterPage } from './pages/applicant/RegisterPage';
import { VerifyEmailPage } from './pages/applicant/VerifyEmailPage';
import { ForgotPasswordPage } from './pages/applicant/ForgotPasswordPage';
import { DashboardPage } from './pages/applicant/DashboardPage';
import { MyApplicationsPage } from './pages/applicant/MyApplicationsPage';
import { ApplicationDetailPage } from './pages/applicant/ApplicationDetailPage';
import { ProfilePage } from './pages/applicant/ProfilePage';
import { DocumentCenterPage } from './pages/applicant/DocumentCenterPage';
import { NotificationsPage } from './pages/applicant/NotificationsPage';
import { SettingsPage } from './pages/applicant/SettingsPage';
import { ApplyTeachingPage } from './pages/applicant/ApplyTeachingPage';
import { ApplyNonTeachingPage } from './pages/applicant/ApplyNonTeachingPage';
import { ApplicationSuccessPage } from './pages/applicant/ApplicationSuccessPage';

// HR / Admin Pages
import { AdminLoginPage } from './pages/admin/AdminLoginPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { JobListPage } from './pages/admin/JobListPage';
import { JobCreateEditPage } from './pages/admin/JobCreateEditPage';
import { ApplicationsListPage } from './pages/admin/ApplicationsListPage';
import { CandidateProfilePage } from './pages/admin/CandidateProfilePage';
import { ScreeningPage } from './pages/admin/ScreeningPage';
import { InterviewsPage } from './pages/admin/InterviewsPage';
import { ReportsPage } from './pages/admin/ReportsPage';
import { UserManagementPage } from './pages/admin/UserManagementPage';
import { AuditLogsPage } from './pages/admin/AuditLogsPage';
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage';

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <ToastProvider>
        <BrowserRouter>
          <Routes>
            {/* 1. Public Portal Routes */}
            <Route element={<PublicLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/careers" element={<CareersPage />} />
              <Route path="/teaching-positions" element={<TeachingPositionsPage />} />
              <Route path="/non-teaching-positions" element={<NonTeachingPositionsPage />} />
              <Route path="/jobs/:jobId" element={<JobDetailsPage />} />
              <Route path="/track-application" element={<TrackApplicationPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/contact" element={<ContactPage />} />
              
              {/* Standalone Auth screens with public navbar */}
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/verify-email" element={<VerifyEmailPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />

              {/* Standalone Multi-step Application Flows */}
              <Route path="/apply/:jobId/teaching" element={<ApplyTeachingPage />} />
              <Route path="/apply/:jobId/non-teaching" element={<ApplyNonTeachingPage />} />
              <Route path="/application-success" element={<ApplicationSuccessPage />} />
            </Route>

            {/* 2. Applicant Workspace Routes (auth required) */}
            <Route element={<ProtectedRoute allow={['applicant']} loginPath="/login" />}>
              <Route path="/applicant" element={<ApplicantLayout />}>
                <Route index element={<Navigate to="/applicant/dashboard" replace />} />
                <Route path="dashboard" element={<DashboardPage />} />
                <Route path="applications" element={<MyApplicationsPage />} />
                <Route path="applications/:applicationId" element={<ApplicationDetailPage />} />
                <Route path="profile" element={<ProfilePage />} />
                <Route path="documents" element={<DocumentCenterPage />} />
                <Route path="notifications" element={<NotificationsPage />} />
                <Route path="settings" element={<SettingsPage />} />
              </Route>
            </Route>

            {/* 3. HR / Admin Portal Routes (auth required) */}
            <Route path="/admin/login" element={<AdminLoginPage />} />
            <Route
              element={<ProtectedRoute allow={['super_admin', 'hr_admin', 'selection_committee']} loginPath="/admin/login" />}
            >
              <Route path="/admin" element={<AdminLayout />}>
                <Route index element={<Navigate to="/admin/dashboard" replace />} />
                <Route path="dashboard" element={<AdminDashboardPage />} />
                <Route path="jobs" element={<JobListPage />} />
                <Route path="jobs/create" element={<JobCreateEditPage />} />
                <Route path="jobs/:jobId/edit" element={<JobCreateEditPage />} />
                <Route path="applications" element={<ApplicationsListPage />} />
                <Route path="applications/:applicationId" element={<CandidateProfilePage />} />
                <Route path="screening" element={<ScreeningPage />} />
                <Route path="interviews" element={<InterviewsPage />} />
                <Route path="reports" element={<ReportsPage />} />
                <Route path="notifications" element={<NotificationsPage />} />
                {/* Super-admin-only */}
                <Route element={<ProtectedRoute allow={['super_admin']} loginPath="/admin/login" />}>
                  <Route path="users" element={<UserManagementPage />} />
                </Route>
                <Route path="audit-logs" element={<AuditLogsPage />} />
                <Route path="settings" element={<AdminSettingsPage />} />
              </Route>
            </Route>

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </ToastProvider>
    </AuthProvider>
  );
};
