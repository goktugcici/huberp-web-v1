import { useEffect, useState } from 'react';
import { AlertTriangle, ClipboardList, Coins, Factory, Package, Users } from 'lucide-react';
import { apiGet } from '../lib/api';

interface DashboardData {
  counts: {
    products: number;
    accounts: number;
    openPurchases: number;
    openWorkOrders: number;
    pendingQuality: number;
    lowStock: number;
  };
  kpis: {
    inventoryValue: number;
    financeNet: number;
  };
  lowStock: Array<{ id: string; sku: string; name: string; currentStock: number; minStock: number }>;
}

export function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [notifications, setNotifications] = useState<Array<{ id: string; title: string; message: string; severity: string }>>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void Promise.all([apiGet<DashboardData>('/reports/dashboard'), apiGet<typeof notifications>('/reports/notifications')])
      .then(([dashboard, notes]) => {
        setData(dashboard);
        setNotifications(notes);
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Dashboard verisi alınamadı'))
      .finally(() => setLoading(false));
  }, []);

  const cards = [
    { label: 'Stok Kalemi', value: data?.counts.products ?? 0, icon: Package, tone: 'blue' },
    { label: 'Cari Kart', value: data?.counts.accounts ?? 0, icon: Users, tone: 'green' },
    { label: 'Açık Satınalma', value: data?.counts.openPurchases ?? 0, icon: ClipboardList, tone: 'amber' },
    { label: 'Açık İş Emri', value: data?.counts.openWorkOrders ?? 0, icon: Factory, tone: 'purple' },
    { label: 'Kalite Kuyruğu', value: data?.counts.pendingQuality ?? 0, icon: AlertTriangle, tone: 'red' },
    { label: 'Finans Net', value: currency(data?.kpis.financeNet ?? 0), icon: Coins, tone: 'slate' }
  ];

  return (
    <div className="page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Canlı Operasyon</p>
          <h1>Dashboard</h1>
          <p>Cari, stok, üretim, kalite ve finans akışlarının sunucu verisiyle birleşen özet görünümü.</p>
        </div>
      </div>

      {loading ? <div className="empty-state">Dashboard verisi yükleniyor</div> : null}
      {error ? <div className="error-banner">{error}</div> : null}

      <div className="kpi-grid">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <section key={card.label} className={`kpi-card ${card.tone}`}>
              <Icon size={22} />
              <span>{card.label}</span>
              <strong>{card.value}</strong>
            </section>
          );
        })}
      </div>

      <div className="split-grid">
        <section className="panel">
          <div className="panel-header">
            <h2>Kritik Stok</h2>
          </div>
          <div className="stack-list">
            {(data?.lowStock ?? []).map((item) => (
              <div className="list-row" key={item.id}>
                <div>
                  <strong>{item.name}</strong>
                  <span>{item.sku}</span>
                </div>
                <b>
                  {item.currentStock} / {item.minStock}
                </b>
              </div>
            ))}
            {!data?.lowStock?.length ? <div className="empty-state">Kritik stok yok</div> : null}
          </div>
        </section>

        <section className="panel">
          <div className="panel-header">
            <h2>Bildirimler</h2>
          </div>
          <div className="stack-list">
            {notifications.map((note) => (
              <div className="list-row" key={note.id}>
                <div>
                  <strong>{note.title}</strong>
                  <span>{note.message}</span>
                </div>
                <b className={`status ${note.severity}`}>{note.severity}</b>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

function currency(value: number) {
  return new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', maximumFractionDigits: 0 }).format(value);
}
