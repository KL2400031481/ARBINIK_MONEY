import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, CssBaseline } from '@mui/material';
import theme from './theme';
import { AuthProvider } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import { TimezoneProvider } from './context/TimezoneContext';
import { ProtectedRoute } from './components/common/ProtectedRoute';
import { AdminRoute } from './components/common/AdminRoute';
import { MainLayout } from './components/layout/MainLayout';

// Auth Pages
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';

// User Pages
import { UserDashboardPage } from './pages/user/UserDashboardPage';
import { WalletsPage } from './pages/user/WalletsPage';
import { SendMoneyPage } from './pages/user/SendMoneyPage';
import { CurrencyConvertPage } from './pages/user/CurrencyConvertPage';
import { TransactionsPage } from './pages/user/TransactionsPage';
import { TransactionDetailsPage } from './pages/user/TransactionDetailsPage';
import { AnalyticsPage } from './pages/user/AnalyticsPage';
import { ProfilePage } from './pages/user/ProfilePage';
import { SecuritySettingsPage } from './pages/user/SecuritySettingsPage';
import { ResilienceIntelligencePage } from './pages/user/ResilienceIntelligencePage';
import { NotificationsPage } from './pages/user/NotificationsPage';
import { BudgetOverviewPage } from './pages/budget/BudgetOverviewPage';
import { AiFinancialAssistantPage } from './pages/ai/AiFinancialAssistantPage';

// Global Pay Pages
import { GlobalPayDashboardPage } from './pages/globalpay/GlobalPayDashboardPage';
import { SendGloballyPage } from './pages/globalpay/SendGloballyPage';
import { ScanAndPayPage } from './pages/globalpay/ScanAndPayPage';
import { WalletTransferPage } from './pages/globalpay/WalletTransferPage';
import { BeneficiariesPage } from './pages/globalpay/BeneficiariesPage';
import { AllCurrencyConverterPage } from './pages/globalpay/AllCurrencyConverterPage';
import { GlobalTransferHistoryPage } from './pages/globalpay/GlobalTransferHistoryPage';

// About & Founder Profile Pages
import { FounderProfilePage } from './pages/about/FounderProfilePage';

// Admin Pages
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminUsersPage } from './pages/admin/AdminUsersPage';
import { AdminWalletsPage } from './pages/admin/AdminWalletsPage';
import { AdminTransactionsPage } from './pages/admin/AdminTransactionsPage';
import { AdminFraudAlertsPage } from './pages/admin/AdminFraudAlertsPage';
import { AdminReconciliationPage } from './pages/admin/AdminReconciliationPage';
import { AdminAuditLogsPage } from './pages/admin/AdminAuditLogsPage';
import { AdminSystemHealthPage } from './pages/admin/AdminSystemHealthPage';

export const App: React.FC = () => {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <NotificationProvider>
        <AuthProvider>
          <TimezoneProvider>
            <BrowserRouter>
            <Routes>
              {/* Public Routes */}
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />

              {/* Protected User Portal */}
              <Route element={<ProtectedRoute />}>
                <Route element={<MainLayout />}>
                  <Route path="/dashboard" element={<UserDashboardPage />} />
                  <Route path="/wallets" element={<WalletsPage />} />
                  <Route path="/budget" element={<BudgetOverviewPage />} />
                  <Route path="/send" element={<SendMoneyPage />} />
                  <Route path="/convert" element={<CurrencyConvertPage />} />
                  <Route path="/transactions" element={<TransactionsPage />} />
                  <Route path="/transactions/:id" element={<TransactionDetailsPage />} />
                  <Route path="/analytics" element={<AnalyticsPage />} />
                  <Route path="/ai-financial-assistant" element={<AiFinancialAssistantPage />} />
                  <Route path="/profile" element={<ProfilePage />} />
                  <Route path="/security" element={<SecuritySettingsPage />} />
                  <Route path="/resilience" element={<ResilienceIntelligencePage />} />
                  <Route path="/notifications" element={<NotificationsPage />} />

                  {/* ARBINIK Global Pay Routes */}
                  <Route path="/global-pay" element={<GlobalPayDashboardPage />} />
                  <Route path="/global-pay/send" element={<SendGloballyPage />} />
                  <Route path="/global-pay/scan" element={<ScanAndPayPage />} />
                  <Route path="/global-pay/transfer" element={<WalletTransferPage />} />
                  <Route path="/global-pay/beneficiaries" element={<BeneficiariesPage />} />
                  <Route path="/global-pay/converter" element={<AllCurrencyConverterPage />} />
                  <Route path="/global-pay/history" element={<GlobalTransferHistoryPage />} />

                  {/* ABOUT ARBINIK & CEO Founder Dashboard Routes */}
                  <Route path="/founder-dashboard" element={<FounderProfilePage initialSection="cards" />} />
                  <Route path="/about/founder" element={<FounderProfilePage initialSection="cards" />} />
                  <Route path="/about/cards" element={<FounderProfilePage initialSection="cards" />} />
                  <Route path="/about/details" element={<FounderProfilePage initialSection="details" />} />
                  <Route path="/about/signature" element={<FounderProfilePage initialSection="signature" />} />
                  <Route path="/about/achievements" element={<FounderProfilePage initialSection="achievements" />} />
                  <Route path="/about/settings" element={<FounderProfilePage initialSection="settings" />} />
                  <Route path="/about/dedication" element={<FounderProfilePage initialSection="vision" />} />
                  <Route path="/about/vision" element={<FounderProfilePage initialSection="vision" />} />
                  <Route path="/about/mission" element={<FounderProfilePage initialSection="vision" />} />
                  <Route path="/about/technology" element={<FounderProfilePage initialSection="technology" />} />

                  {/* Protected Admin Portal */}
                  <Route element={<AdminRoute />}>
                    <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
                    <Route path="/admin/users" element={<AdminUsersPage />} />
                    <Route path="/admin/wallets" element={<AdminWalletsPage />} />
                    <Route path="/admin/transfers" element={<AdminTransactionsPage />} />
                    <Route path="/admin/fraud" element={<AdminFraudAlertsPage />} />
                    <Route path="/admin/reconciliation" element={<AdminReconciliationPage />} />
                    <Route path="/admin/audit-logs" element={<AdminAuditLogsPage />} />
                    <Route path="/admin/health" element={<AdminSystemHealthPage />} />
                  </Route>
                </Route>
              </Route>

              {/* Default Redirect */}
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </BrowserRouter>
          </TimezoneProvider>
        </AuthProvider>
      </NotificationProvider>
    </ThemeProvider>
  );
};

export default App;
