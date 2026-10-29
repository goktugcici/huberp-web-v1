import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './auth/AuthProvider';
import { Layout } from './components/Layout';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import {
  AccountsPage,
  AuditPage,
  CommercialReadinessPage,
  FinancePage,
  InventoryPage,
  OeePage,
  ProductionPage,
  PurchasingPage,
  QualityPage,
  ReportsPage,
  SalesPage,
  TraceabilityPage,
  UsersPage,
  WarehousesPage
} from './pages/CorePages';

export function App() {
  const { session } = useAuth();

  if (!session) return <LoginPage />;

  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<DashboardPage />} />
        <Route path="accounts" element={<AccountsPage />} />
        <Route path="inventory" element={<InventoryPage />} />
        <Route path="warehouses" element={<WarehousesPage />} />
        <Route path="purchasing" element={<PurchasingPage />} />
        <Route path="sales" element={<SalesPage />} />
        <Route path="production" element={<ProductionPage />} />
        <Route path="oee" element={<OeePage />} />
        <Route path="quality" element={<QualityPage />} />
        <Route path="traceability" element={<TraceabilityPage />} />
        <Route path="finance" element={<FinancePage />} />
        <Route path="reports" element={<ReportsPage />} />
        <Route path="audit" element={<AuditPage />} />
        <Route path="commercial" element={<CommercialReadinessPage />} />
        <Route path="admin/users" element={<UsersPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
