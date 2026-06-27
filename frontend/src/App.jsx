import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import AuthProvider from './auth/AuthProvider';
import AppShell from './components/AppShell';
import RequireAuth from './components/RequireAuth';
import RequireRole from './components/RequireRole';
import CompanyProfileProvider from './companyProfile/CompanyProfileProvider';
import MenuProvider from './menu/MenuProvider';
import UsersProvider from './users/UsersProvider';
import DashboardPage from './pages/Dashboard';
import DailyReportPage from './pages/DailyReport';
import MenuPage from './pages/Menu';
import AddOnsPage from './pages/AddOns';
import LoginPage from './pages/Login';
import NewOrderPage from './pages/NewOrder';
import OrderHistoryPage from './pages/OrderHistory';
import UsersPage from './pages/Users';
import SettingsPage from './pages/Settings';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CompanyProfileProvider>
          <MenuProvider>
            <UsersProvider>
              <Routes>
              <Route path="/login" element={<LoginPage />} />
              <Route
                path="/*"
                element={
                  <RequireAuth>
                    <AppShell>
                      <Routes>
                        <Route path="/" element={<Navigate to="/new-order" replace />} />
                        <Route path="/dashboard" element={<DashboardPage />} />
                        <Route path="/new-order" element={<NewOrderPage />} />
                        <Route path="/order-history" element={<OrderHistoryPage />} />
                        <Route path="/daily-report" element={<DailyReportPage />} />
                        <Route path="/menu" element={<MenuPage />} />
                        <Route
                          path="/add-ons"
                          element={
                            <RequireRole allowedRoles={['Admin', 'Manager']}>
                              <AddOnsPage />
                            </RequireRole>
                          }
                        />
                        <Route
                          path="/users"
                          element={
                            <RequireRole allowedRoles={['Admin']}>
                              <UsersPage />
                            </RequireRole>
                          }
                        />
                        <Route
                          path="/settings"
                          element={
                            <RequireRole allowedRoles={['Admin', 'Manager']}>
                              <SettingsPage />
                            </RequireRole>
                          }
                        />
                      </Routes>
                    </AppShell>
                  </RequireAuth>
                }
              />
              </Routes>
            </UsersProvider>
          </MenuProvider>
        </CompanyProfileProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
