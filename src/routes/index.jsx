import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from '../components/common/ProtectedRoute';
import RoleRoute from '../components/common/RoleRoute';
import PageSkeleton from '../components/common/PageSkeleton';
import EnterpriseLayout from '../layouts/EnterpriseLayout';
import AuthLayout from '../layouts/AuthLayout';
import LoginPage from '../features/auth/pages/LoginPage';
import ForgotPasswordPage from '../features/auth/pages/ForgotPasswordPage';
import ResetPasswordPage from '../features/auth/pages/ResetPasswordPage';
import ForbiddenPage from '../features/system/pages/ForbiddenPage';
import NotFoundPage from '../features/system/pages/NotFoundPage';
import SessionExpiredPage from '../features/system/pages/SessionExpiredPage';
import { getRoleHomePath } from '../utils/roleRouting';
import { useAuth } from '../hooks/useAuth';

const DashboardPage = lazy(() => import('../features/auth/pages/DashboardPage'));
const ProcurementPage = lazy(() => import('../features/procurement/pages/ProcurementPage'));
const ProcurementDetailsPage = lazy(() => import('../features/procurement/pages/ProcurementDetailsPage'));
const ApprovalWorkbenchPage = lazy(() => import('../features/approval/pages/ApprovalWorkbenchPage'));
const VendorPage = lazy(() => import('../features/vendor/pages/VendorPage'));
const VendorDetailsPage = lazy(() => import('../features/vendor/pages/VendorDetailsPage'));
const RiskPage = lazy(() => import('../features/risk/pages/RiskPage'));
const CompliancePage = lazy(() => import('../features/compliance/pages/CompliancePage'));
const AuditPage = lazy(() => import('../features/audit/pages/AuditPage'));
const ReportsPage = lazy(() => import('../features/reports/pages/ReportsPage'));
const SettingsPage = lazy(() => import('../features/settings/pages/SettingsPage'));
const EmployeePage = lazy(() => import('../features/employee/pages/EmployeePage'));

const routeRoles = {
  dashboard: ['Super Admin', 'Operations Manager', 'Risk Manager', 'Compliance Officer', 'Auditor'],
  procurement: ['Super Admin', 'Operations Manager'],
  approvals: ['Super Admin', 'Operations Manager'],
  vendors: ['Super Admin', 'Operations Manager', 'Compliance Officer'],
  risk: ['Super Admin', 'Risk Manager'],
  compliance: ['Super Admin', 'Compliance Officer', 'Risk Manager'],
  audit: ['Super Admin', 'Auditor'],
  reports: ['Super Admin', 'Operations Manager', 'Risk Manager', 'Compliance Officer', 'Auditor'],
  settings: ['Super Admin', 'Operations Manager', 'Risk Manager', 'Compliance Officer', 'Auditor'],
  employee: ['Employee'],
};

const suspense = (node) => <Suspense fallback={<PageSkeleton />}>{node}</Suspense>;

function RoleHomeRedirect() {
  const { user } = useAuth();
  return <Navigate to={getRoleHomePath(user?.role)} replace />;
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route
        path="/login"
        element={
          <AuthLayout>
            <LoginPage />
          </AuthLayout>
        }
      />
      <Route
        path="/forgot-password"
        element={
          <AuthLayout>
            <ForgotPasswordPage />
          </AuthLayout>
        }
      />
      <Route
        path="/reset-password"
        element={
          <AuthLayout>
            <ResetPasswordPage />
          </AuthLayout>
        }
      />
      <Route
        path="/employee"
        element={
          <ProtectedRoute>
            <RoleRoute allowedRoles={routeRoles.employee}>
              {suspense(<EmployeePage />)}
            </RoleRoute>
          </ProtectedRoute>
        }
      />
      <Route path="/session-expired" element={<SessionExpiredPage />} />
      <Route path="/403" element={<ForbiddenPage />} />
      <Route path="/404" element={<NotFoundPage />} />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <EnterpriseLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<RoleHomeRedirect />} />
        <Route path="dashboard" element={<RoleRoute allowedRoles={routeRoles.dashboard}>{suspense(<DashboardPage />)}</RoleRoute>} />
        <Route path="procurement" element={<RoleRoute allowedRoles={routeRoles.procurement}>{suspense(<ProcurementPage />)}</RoleRoute>} />
        <Route path="procurement/:id" element={<RoleRoute allowedRoles={routeRoles.procurement}>{suspense(<ProcurementDetailsPage />)}</RoleRoute>} />
        <Route path="approvals" element={<RoleRoute allowedRoles={routeRoles.approvals}>{suspense(<ApprovalWorkbenchPage />)}</RoleRoute>} />
        <Route path="vendors" element={<RoleRoute allowedRoles={routeRoles.vendors}>{suspense(<VendorPage />)}</RoleRoute>} />
        <Route path="vendors/:id" element={<RoleRoute allowedRoles={routeRoles.vendors}>{suspense(<VendorDetailsPage />)}</RoleRoute>} />
        <Route path="risk" element={<RoleRoute allowedRoles={routeRoles.risk}>{suspense(<RiskPage />)}</RoleRoute>} />
        <Route path="compliance" element={<RoleRoute allowedRoles={routeRoles.compliance}>{suspense(<CompliancePage />)}</RoleRoute>} />
        <Route path="audit" element={<RoleRoute allowedRoles={routeRoles.audit}>{suspense(<AuditPage />)}</RoleRoute>} />
        <Route path="reports" element={<RoleRoute allowedRoles={routeRoles.reports}>{suspense(<ReportsPage />)}</RoleRoute>} />
        <Route path="settings" element={<RoleRoute allowedRoles={routeRoles.settings}>{suspense(<SettingsPage />)}</RoleRoute>} />
      </Route>
      <Route path="*" element={<Navigate to="/404" replace />} />
    </Routes>
  );
}
