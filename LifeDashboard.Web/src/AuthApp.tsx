import {
  BrowserRouter,
  Navigate,
  Outlet,
  Route,
  Routes,
} from 'react-router-dom';
import App from './App';
import { useAuthStore } from './application/stores/authStore';
import { apiDashboardDataSource } from './infrastructure/dashboard/api/ApiDashboardDataSource';
import DashboardV3Page from './presentation/pages/DashboardV3Page';
import HomePage from './presentation/pages/HomePage';
import PlanPage from './presentation/pages/PlanPage';
import MePage from './presentation/pages/MePage';
import { TransactionsPage as DashboardV4TransactionsPage } from './presentation/pages/TransactionsPage';
import { AccountsPage } from './presentation/pages/dashboard-v4/accounts/AccountsPage';
import { AccountDetailPage } from './presentation/pages/dashboard-v4/accounts/AccountDetailPage';
import { GoalsPage } from './presentation/pages/dashboard-v4/goals/GoalsPage';
import { ReportsPage } from './presentation/pages/dashboard-v4/reports/ReportsPage';
import { BudgetPage } from './presentation/pages/dashboard-v4/budget/BudgetPage';
import { FixedCommitmentsPage } from './presentation/pages/dashboard-v4/recurring/FixedCommitmentsPage';
import { CategoriesPage } from './presentation/pages/dashboard-v4/categories/CategoriesPage';
import { SettingsPage } from './presentation/pages/dashboard-v4/settings/SettingsPage';
import LoginPage from './presentation/pages/LoginPage';
import RegisterPage from './presentation/pages/RegisterPage';
import RequireAuth from './presentation/RequireAuth';
import { RequireCategoryInitialization } from './presentation/guards/RequireCategoryInitialization';
import { DashboardShell } from './presentation/layouts/DashboardShell';
import { useAuthenticatedOnboardingBootstrap } from './application/bootstrap/useAuthenticatedOnboardingBootstrap';

function Dashboard() {
  const username = useAuthStore((state) => state.username);
  const logout = useAuthStore((state) => state.logout);

  return (
    <>
      <header className="app-user-nav">
        <span>{username}</span>
        <button onClick={logout}>Logout</button>
      </header>
      <App />
    </>
  );
}

function LoginRoute() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  return isAuthenticated
    ? <Navigate to="/dashboard" replace />
    : <LoginPage />;
}

export default function AuthApp() {
  useAuthenticatedOnboardingBootstrap();

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginRoute />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route element={<RequireAuth />}>
          <Route
            element={
              <RequireCategoryInitialization>
                <Outlet />
              </RequireCategoryInitialization>
            }
          >
            <Route element={<DashboardShell />}>
              <Route
                path="/dashboard"
                element={<HomePage />}
              />
              <Route
                path="/dashboard-v3"
                element={<DashboardV3Page dataSource={apiDashboardDataSource} />}
              />
              <Route
                path="/dashboard-v4/transactions"
                element={<DashboardV4TransactionsPage />}
              />
              <Route path="/dashboard-v4/accounts" element={<AccountsPage />} />
              <Route
                path="/dashboard-v4/accounts/:accountId"
                element={<AccountDetailPage />}
              />
              <Route path="/dashboard-v4/goals" element={<GoalsPage />} />
              <Route path="/dashboard-v4/reports" element={<ReportsPage />} />
              <Route path="/dashboard-v4/budget" element={<BudgetPage />} />
              <Route path="/dashboard-v4/recurring" element={<FixedCommitmentsPage />} />
              <Route path="/dashboard-v4/categories" element={<CategoriesPage />} />
              <Route path="/dashboard-v4/settings" element={<SettingsPage />} />
              <Route path="/dashboard-v4/plan" element={<PlanPage />} />
              <Route path="/dashboard-v4/me" element={<MePage />} />
            </Route>
            <Route path="/dashboard-v4" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard-v4/home" element={<Navigate to="/dashboard" replace />} />
            <Route
              path="/transactions"
              element={<Navigate to="/dashboard-v4/transactions" replace />}
            />
            <Route element={<Dashboard />}>
              <Route index element={<Navigate to="/dashboard" replace />} />
              <Route
                path="/responsibilities"
                element={<Navigate to="/dashboard-v4/recurring" replace />}
              />
              <Route
                path="/goals"
                element={<Navigate to="/dashboard-v4/goals" replace />}
              />
              <Route
                path="/stats"
                element={<Navigate to="/dashboard-v4/reports" replace />}
              />
              <Route
                path="/accounts"
                element={<Navigate to="/dashboard-v4/accounts" replace />}
              />
            </Route>
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
