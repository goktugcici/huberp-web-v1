import {
  BarChart3,
  ClipboardCheck,
  Factory,
  FileClock,
  Gauge,
  Landmark,
  LineChart,
  LogOut,
  Package,
  QrCode,
  ReceiptText,
  ShieldCheck,
  Truck,
  Users,
  Warehouse
} from 'lucide-react';
import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../auth/AuthProvider';

const nav = [
  { to: '/', label: 'Dashboard', icon: Gauge },
  { to: '/accounts', label: 'Cari', icon: Users },
  { to: '/inventory', label: 'Stok', icon: Package },
  { to: '/warehouses', label: 'Depo', icon: Warehouse },
  { to: '/purchasing', label: 'Satınalma', icon: Truck },
  { to: '/sales', label: 'Satış', icon: ReceiptText },
  { to: '/production', label: 'Üretim', icon: Factory },
  { to: '/oee', label: 'OEE', icon: LineChart },
  { to: '/quality', label: 'Kalite', icon: ClipboardCheck },
  { to: '/traceability', label: 'İzlenebilirlik', icon: QrCode },
  { to: '/finance', label: 'Finans', icon: Landmark },
  { to: '/reports', label: 'Raporlar', icon: BarChart3 },
  { to: '/audit', label: 'Audit', icon: FileClock },
  { to: '/commercial', label: 'Ticari Hazırlık', icon: ClipboardCheck },
  { to: '/admin/users', label: 'Yönetim', icon: ShieldCheck }
];

export function Layout() {
  const { session, logout } = useAuth();

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">H</div>
          <div>
            <strong>HubERP</strong>
            <span>Web 1.0</span>
          </div>
        </div>
        <nav>
          {nav.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink key={item.to} to={item.to} end={item.to === '/'}>
                <Icon size={18} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </aside>
      <main>
        <header className="topbar">
          <div>
            <span className="eyebrow">On-prem ERP</span>
            <strong>Çok kullanıcılı web hattı</strong>
          </div>
          <div className="user-chip">
            <span>{session?.user.username}</span>
            <small>{session?.user.role}</small>
            <button className="icon-button" title="Çıkış" onClick={logout}>
              <LogOut size={17} />
            </button>
          </div>
        </header>
        <div className="content">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
