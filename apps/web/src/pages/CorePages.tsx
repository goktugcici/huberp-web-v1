import { useEffect, useMemo, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import type { CommercialReadinessSummary, ReadinessStatus } from '@huberp/shared';
import {
  ArrowRightLeft,
  CalendarDays,
  CheckCircle2,
  Factory,
  PackageCheck,
  Play,
  Plus,
  QrCode,
  RefreshCcw,
  Search,
  ScanLine,
  TrendingUp,
  XCircle
} from 'lucide-react';
import { apiGet, apiPatch, apiPost } from '../lib/api';
import { AnyRow, DataTable } from '../components/DataTable';
import { Field, ResourcePage } from '../components/ResourcePage';

type Option = { label: string; value: string };

export function AccountsPage() {
  return (
    <ResourcePage
      title="Cari Kartlar"
      description="Müşteri ve tedarikçi kartları, bakiye ve iletişim bilgileri."
      queryPath="/accounts"
      createPath="/accounts"
      columns={[
        { key: 'code', label: 'Kod' },
        { key: 'name', label: 'Ad' },
        { key: 'type', label: 'Tip' },
        { key: 'email', label: 'E-posta' },
        { key: 'balance', label: 'Bakiye' }
      ]}
      fields={[
        { name: 'code', label: 'Kod' },
        { name: 'name', label: 'Ad' },
        {
          name: 'type',
          label: 'Tip',
          type: 'select',
          options: [
            { label: 'Müşteri', value: 'CUSTOMER' },
            { label: 'Tedarikçi', value: 'SUPPLIER' },
            { label: 'İkisi', value: 'BOTH' }
          ]
        },
        { name: 'email', label: 'E-posta' },
        { name: 'balance', label: 'Bakiye', type: 'number' }
      ]}
    />
  );
}

export function InventoryPage() {
  const [warehouses, setWarehouses] = useState<Option[]>([]);

  useEffect(() => {
    void apiGet<AnyRow[]>('/inventory/warehouses').then((rows) =>
      setWarehouses(rows.map((warehouse) => ({ label: `${warehouse.code} - ${warehouse.name}`, value: warehouse.id })))
    );
  }, []);

  return (
    <ResourcePage
      title="Stok ve Envanter"
      description="Ürün kartları, depo, minimum stok ve maliyet verileri."
      queryPath="/inventory/products"
      createPath="/inventory/products"
      columns={[
        { key: 'sku', label: 'Stok Kodu' },
        { key: 'name', label: 'Ürün' },
        { key: 'category', label: 'Kategori' },
        { key: 'warehouse.name', label: 'Depo' },
        { key: 'currentStock', label: 'Stok' },
        { key: 'minStock', label: 'Min.' },
        { key: 'unitCost', label: 'Birim Maliyet' }
      ]}
      fields={[
        { name: 'sku', label: 'Stok Kodu' },
        { name: 'name', label: 'Ürün' },
        { name: 'category', label: 'Kategori' },
        { name: 'barcode', label: 'Barkod' },
        { name: 'currentStock', label: 'Stok', type: 'number' },
        { name: 'minStock', label: 'Min. Stok', type: 'number' },
        { name: 'unitCost', label: 'Birim Maliyet', type: 'number' },
        ...(warehouses.length ? [{ name: 'warehouseId', label: 'Depo', type: 'select' as const, options: warehouses }] : [])
      ]}
      afterLoad={(rows) => (
        <div className="metric-strip">
          <span>Toplam stok kalemi: {rows.length}</span>
          <span>Kritik stok: {rows.filter((row) => Number(row.currentStock) <= Number(row.minStock)).length}</span>
          <span>Toplam değer: {currency(rows.reduce((sum, row) => sum + Number(row.currentStock) * Number(row.unitCost), 0))}</span>
        </div>
      )}
    />
  );
}

export function WarehousesPage() {
  const { products } = useReferenceOptions();
  const [warehouses, setWarehouses] = useState<AnyRow[]>([]);
  const [balances, setBalances] = useState<AnyRow[]>([]);
  const [transfers, setTransfers] = useState<AnyRow[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [warehouseForm, setWarehouseForm] = useState({ code: '', name: '', location: '' });
  const [transferForm, setTransferForm] = useState({
    productId: '',
    fromWarehouseId: '',
    toWarehouseId: '',
    quantity: 1,
    note: ''
  });

  const reload = async () => {
    setError(null);
    const [nextWarehouses, nextBalances, nextTransfers] = await Promise.all([
      apiGet<AnyRow[]>('/inventory/warehouses'),
      apiGet<AnyRow[]>('/inventory/balances'),
      apiGet<AnyRow[]>('/inventory/transfers')
    ]);
    setWarehouses(nextWarehouses);
    setBalances(nextBalances);
    setTransfers(nextTransfers);
  };

  useEffect(() => {
    void reload().catch((err) => setError(err instanceof Error ? err.message : 'Depo verisi alınamadı'));
  }, []);

  const warehouseOptions = warehouses.map((warehouse) => ({
    label: `${warehouse.code} - ${warehouse.name}`,
    value: warehouse.id
  }));

  const createWarehouse = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    try {
      await apiPost('/inventory/warehouses', warehouseForm);
      setWarehouseForm({ code: '', name: '', location: '' });
      await reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Depo oluşturulamadı');
    }
  };

  const createTransfer = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    try {
      await apiPost('/inventory/transfers', transferForm);
      setTransferForm((current) => ({ ...current, quantity: 1, note: '' }));
      await reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Transfer oluşturulamadı');
    }
  };

  const completeTransfer = async (id: string) => {
    setError(null);
    try {
      await apiPatch(`/inventory/transfers/${id}/complete`);
      await reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Transfer tamamlanamadı');
    }
  };

  return (
    <div className="page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Çoklu depo</p>
          <h1>Depo Yönetimi</h1>
          <p>Depo kartları, ürün bazlı bakiyeler ve depolar arası transfer akışı.</p>
        </div>
        <button className="icon-button" title="Yenile" onClick={() => void reload()}>
          <RefreshCcw size={18} />
        </button>
      </div>

      {error ? <div className="error-banner">{error}</div> : null}

      <div className="management-grid">
        <section className="panel">
          <div className="panel-header">
            <h2>Yeni Depo</h2>
          </div>
          <form className="inline-form compact" onSubmit={createWarehouse}>
            <label>
              <span>Kod</span>
              <input value={warehouseForm.code} onChange={(event) => setWarehouseForm((current) => ({ ...current, code: event.target.value }))} required />
            </label>
            <label>
              <span>Ad</span>
              <input value={warehouseForm.name} onChange={(event) => setWarehouseForm((current) => ({ ...current, name: event.target.value }))} required />
            </label>
            <label>
              <span>Konum</span>
              <input value={warehouseForm.location} onChange={(event) => setWarehouseForm((current) => ({ ...current, location: event.target.value }))} />
            </label>
            <button className="primary-button" type="submit">
              <Plus size={18} />
              Kaydet
            </button>
          </form>
        </section>

        <section className="panel">
          <div className="panel-header">
            <h2>Transfer Talebi</h2>
            <ArrowRightLeft size={18} />
          </div>
          <form className="inline-form transfer-form" onSubmit={createTransfer}>
            <label>
              <span>Ürün</span>
              <select value={transferForm.productId} onChange={(event) => setTransferForm((current) => ({ ...current, productId: event.target.value }))} required>
                <option value="">Seçiniz</option>
                {products.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span>Çıkış Deposu</span>
              <select
                value={transferForm.fromWarehouseId}
                onChange={(event) => setTransferForm((current) => ({ ...current, fromWarehouseId: event.target.value }))}
                required
              >
                <option value="">Seçiniz</option>
                {warehouseOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span>Giriş Deposu</span>
              <select
                value={transferForm.toWarehouseId}
                onChange={(event) => setTransferForm((current) => ({ ...current, toWarehouseId: event.target.value }))}
                required
              >
                <option value="">Seçiniz</option>
                {warehouseOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span>Miktar</span>
              <input
                type="number"
                min={0.001}
                step={0.001}
                value={transferForm.quantity}
                onChange={(event) => setTransferForm((current) => ({ ...current, quantity: Number(event.target.value) }))}
                required
              />
            </label>
            <label>
              <span>Not</span>
              <input value={transferForm.note} onChange={(event) => setTransferForm((current) => ({ ...current, note: event.target.value }))} />
            </label>
            <button className="primary-button" type="submit">
              <ArrowRightLeft size={18} />
              Talep Aç
            </button>
          </form>
        </section>
      </div>

      <DataTable
        title="Depolar"
        rows={warehouses}
        columns={[
          { key: 'code', label: 'Kod' },
          { key: 'name', label: 'Ad' },
          { key: 'location', label: 'Konum' },
          { key: 'updatedAt', label: 'Güncelleme' }
        ]}
      />

      <DataTable
        title="Depo Bakiyeleri"
        rows={balances}
        columns={[
          { key: 'warehouse.code', label: 'Depo' },
          { key: 'warehouse.name', label: 'Depo Adı' },
          { key: 'product.sku', label: 'Ürün Kodu' },
          { key: 'product.name', label: 'Ürün' },
          { key: 'quantity', label: 'Miktar' },
          { key: 'updatedAt', label: 'Güncelleme' }
        ]}
      />

      <DataTable
        title="Transferler"
        rows={transfers}
        columns={[
          { key: 'transferNo', label: 'Transfer No' },
          { key: 'product.sku', label: 'Ürün' },
          { key: 'fromWarehouse.code', label: 'Çıkış' },
          { key: 'toWarehouse.code', label: 'Giriş' },
          { key: 'quantity', label: 'Miktar' },
          { key: 'status', label: 'Durum' },
          { key: 'createdAt', label: 'Tarih' }
        ]}
        actions={(row) =>
          row.status !== 'COMPLETED' ? (
            <button className="row-action" onClick={() => completeTransfer(String(row.id))}>
              <CheckCircle2 size={16} />
              Tamamla
            </button>
          ) : (
            <span className="status success">Tamamlandı</span>
          )
        }
      />
    </div>
  );
}

export function PurchasingPage() {
  const { suppliers, products } = useReferenceOptions();
  const [warehouses, setWarehouses] = useState<Option[]>([]);

  useEffect(() => {
    void apiGet<AnyRow[]>('/inventory/warehouses').then((rows) =>
      setWarehouses(rows.map((warehouse) => ({ label: `${warehouse.code} - ${warehouse.name}`, value: warehouse.id })))
    );
  }, []);

  return (
    <ResourcePage
      title="Satınalma"
      description="Talep, sipariş ve mal kabul akışı; kabul sonrası stok, kalite ve finans hareketi oluşur."
      queryPath="/purchasing/orders"
      createPath="/purchasing/orders"
      columns={[
        { key: 'orderNo', label: 'Sipariş No' },
        { key: 'supplier.name', label: 'Tedarikçi' },
        { key: 'product.sku', label: 'Ürün' },
        { key: 'warehouse.name', label: 'Kabul Deposu' },
        { key: 'quantity', label: 'Miktar' },
        { key: 'unitPrice', label: 'Birim Fiyat' },
        { key: 'status', label: 'Durum' }
      ]}
      fields={[
        selectField('supplierId', 'Tedarikçi', suppliers),
        selectField('productId', 'Ürün', products),
        selectField('warehouseId', 'Kabul Deposu', warehouses),
        { name: 'quantity', label: 'Miktar', type: 'number' },
        { name: 'unitPrice', label: 'Birim Fiyat', type: 'number' }
      ]}
      actions={(row, reload) =>
        row.status !== 'RECEIVED' ? (
          <button className="row-action" onClick={() => apiPatch(`/purchasing/orders/${row.id}/receive`).then(reload)}>
            <PackageCheck size={16} />
            Mal Kabul
          </button>
        ) : (
          <span className="status success">Teslim</span>
        )
      }
    />
  );
}

export function SalesPage() {
  const { customers, products } = useReferenceOptions();

  return (
    <ResourcePage
      title="Satış ve Sipariş"
      description="Tekliften siparişe ve finans kaydına dönüşen satış akışı."
      queryPath="/sales/offers"
      createPath="/sales/offers"
      columns={[
        { key: 'offerNo', label: 'Teklif No' },
        { key: 'customer.name', label: 'Müşteri' },
        { key: 'productId', label: 'Ürün ID' },
        { key: 'quantity', label: 'Miktar' },
        { key: 'unitPrice', label: 'Birim Fiyat' },
        { key: 'status', label: 'Durum' }
      ]}
      fields={[
        selectField('customerId', 'Müşteri', customers),
        selectField('productId', 'Ürün', products),
        { name: 'quantity', label: 'Miktar', type: 'number' },
        { name: 'unitPrice', label: 'Birim Fiyat', type: 'number' }
      ]}
      actions={(row, reload) =>
        row.status !== 'APPROVED' && row.status !== 'ORDERED' ? (
          <button className="row-action" onClick={() => apiPatch(`/sales/offers/${row.id}/approve`).then(reload)}>
            <CheckCircle2 size={16} />
            Onayla
          </button>
        ) : (
          <span className="status success">Onaylı</span>
        )
      }
    />
  );
}

export function ProductionPage() {
  const { products } = useReferenceOptions();

  return (
    <ResourcePage
      title="Üretim"
      description="BOM/reçete referanslı iş emri yönetimi ve MRP-lite ihtiyaç görünümü."
      queryPath="/production/work-orders"
      createPath="/production/work-orders"
      columns={[
        { key: 'orderNo', label: 'İş Emri' },
        { key: 'product.name', label: 'Ürün' },
        { key: 'quantity', label: 'Plan' },
        { key: 'goodQuantity', label: 'Sağlam' },
        { key: 'scrapQuantity', label: 'Fire' },
        { key: 'status', label: 'Durum' },
        { key: 'dueDate', label: 'Termin' }
      ]}
      fields={[
        selectField('productId', 'Ürün', products),
        { name: 'quantity', label: 'Miktar', type: 'number' },
        { name: 'plannedStart', label: 'Plan Başlangıç', type: 'date' },
        { name: 'plannedEnd', label: 'Plan Bitiş', type: 'date' },
        { name: 'dueDate', label: 'Termin', type: 'date' }
      ]}
      afterLoad={(rows) => <ProductionGantt rows={rows} />}
      actions={(row, reload) => (
        <div className="row-actions">
          {row.status === 'PLANNED' ? (
            <button className="row-action" onClick={() => apiPatch(`/production/work-orders/${row.id}/start`).then(reload)}>
              <Play size={16} />
              Başlat
            </button>
          ) : null}
          {row.status !== 'DONE' ? (
            <button
              className="row-action"
              onClick={() => apiPatch(`/production/work-orders/${row.id}/complete`, { goodQuantity: row.quantity, scrapQuantity: 0 }).then(reload)}
            >
              <Factory size={16} />
              Bitir
            </button>
          ) : (
            <span className="status success">Bitti</span>
          )}
        </div>
      )}
    />
  );
}

export function OeePage() {
  const { workOrders } = useWorkOrderOptions();

  return (
    <ResourcePage
      title="OEE Takibi"
      description="Availability x Performance x Quality formülüyle vardiya ve makine bazlı OEE kaydı."
      queryPath="/production/oee"
      createPath="/production/oee"
      columns={[
        { key: 'recordedAt', label: 'Tarih' },
        { key: 'machineName', label: 'Makine' },
        { key: 'shiftCode', label: 'Vardiya' },
        { key: 'workOrder.orderNo', label: 'İş Emri' },
        { key: 'availability', label: 'A %' },
        { key: 'performance', label: 'P %' },
        { key: 'quality', label: 'Q %' },
        { key: 'oee', label: 'OEE %' }
      ]}
      fields={[
        selectField('workOrderId', 'İş Emri', workOrders),
        { name: 'machineName', label: 'Makine' },
        { name: 'shiftCode', label: 'Vardiya' },
        { name: 'plannedMinutes', label: 'Plan dk', type: 'number' },
        { name: 'runMinutes', label: 'Çalışma dk', type: 'number' },
        { name: 'idealCycleSeconds', label: 'İdeal sn/adet', type: 'number' },
        { name: 'totalUnits', label: 'Toplam' , type: 'number' },
        { name: 'goodUnits', label: 'Sağlam', type: 'number' }
      ]}
      afterLoad={(rows) => (
        <>
          <div className="metric-strip">
            <span>Kayıt: {rows.length}</span>
            <span>Ortalama OEE: {rows.length ? (rows.reduce((sum, row) => sum + Number(row.oee), 0) / rows.length).toFixed(1) : 0}%</span>
            <span>En iyi makine: {[...rows].sort((a, b) => Number(b.oee) - Number(a.oee))[0]?.machineName ?? '-'}</span>
          </div>
          <OeeTrendPanel />
        </>
      )}
    />
  );
}

export function TraceabilityPage() {
  const [code, setCode] = useState('LOT-MAM-001-A');
  const [result, setResult] = useState<AnyRow | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [scanHistory, setScanHistory] = useState<AnyRow[]>([]);
  const [scanning, setScanning] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const scan = async () => {
    const normalizedCode = code.trim();
    if (!normalizedCode || scanning) return;
    setError(null);
    setResult(null);
    setScanning(true);
    try {
      const nextResult = await apiPost<AnyRow>('/traceability/scan', { code: normalizedCode });
      setResult(nextResult);
      setScanHistory((current) =>
        [
          {
            id: `${normalizedCode}-${Date.now()}`,
            code: normalizedCode,
            matchType: nextResult.matchType,
            product: nextResult.product,
            scannedAt: new Date().toISOString()
          },
          ...current
        ].slice(0, 8)
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'İz bulunamadı');
    } finally {
      setScanning(false);
      inputRef.current?.focus();
    }
  };

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  return (
    <div className="page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">LOT / Barkod / QR</p>
          <h1>İzlenebilirlik</h1>
          <p>Ürün SKU, barkod, QR payload veya LOT numarası ile üretim soyağacı ve olay geçmişi.</p>
        </div>
      </div>

      <section className="panel">
        <div className="panel-header">
          <h2>Hızlı Sorgu</h2>
          <ScanLine size={18} />
        </div>
        <div className="scan-form">
          <input
            ref={inputRef}
            value={code}
            onChange={(event) => setCode(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault();
                void scan();
              }
            }}
            placeholder="LOT-MAM-001-A veya 8690002000001"
          />
          <button className="primary-button" onClick={scan} disabled={scanning}>
            <Search size={18} />
            {scanning ? 'Okunuyor' : 'Sorgula'}
          </button>
        </div>
      </section>

      {error ? <div className="error-banner">{error}</div> : null}
      {result ? (
        <section className="panel">
          <div className="panel-header">
            <h2>{result.matchType === 'LOT' ? result.lot.lotNo : result.product.sku}</h2>
            <span className="status info">{result.matchType}</span>
          </div>
          <div className="trace-summary">
            <div>
              <span>Ürün</span>
              <strong>{result.product.name}</strong>
            </div>
            <div>
              <span>Barkod</span>
              <strong>{result.product.barcode ?? '-'}</strong>
            </div>
            <div>
              <span>QR</span>
              <strong>{result.product.qrPayload ?? '-'}</strong>
            </div>
          </div>
          <div className="timeline">
            {(result.events ?? []).map((event: AnyRow) => (
              <div className="timeline-event" key={event.id}>
                <span>{new Date(event.eventAt).toLocaleString('tr-TR')}</span>
                <strong>{event.stage} · {event.title}</strong>
                <p>{event.detail ?? event.workOrder?.orderNo ?? ''}</p>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {scanHistory.length ? (
        <DataTable
          title="Son Okumalar"
          rows={scanHistory}
          columns={[
            { key: 'scannedAt', label: 'Zaman' },
            { key: 'code', label: 'Kod' },
            { key: 'matchType', label: 'Eşleşme' },
            { key: 'product.sku', label: 'Ürün Kodu' },
            { key: 'product.name', label: 'Ürün' }
          ]}
        />
      ) : null}

      <TraceabilityLots />
    </div>
  );
}

export function QualityPage() {
  return (
    <ResourcePage
      title="Kalite Kontrol"
      description="Mal kabul ve üretimden gelen kalite muayene kuyruğu, kabul/red ve NCR akışı."
      queryPath="/quality/inspections"
      columns={[
        { key: 'inspectionNo', label: 'Muayene No' },
        { key: 'product.name', label: 'Ürün' },
        { key: 'quantity', label: 'Miktar' },
        { key: 'status', label: 'Durum' },
        { key: 'ncrNote', label: 'NCR' }
      ]}
      actions={(row, reload) =>
        row.status === 'PENDING' ? (
          <div className="row-actions">
            <button className="row-action" onClick={() => apiPatch(`/quality/inspections/${row.id}/accept`).then(reload)}>
              <CheckCircle2 size={16} />
              Kabul
            </button>
            <button className="row-action danger" onClick={() => apiPatch(`/quality/inspections/${row.id}/reject`, { ncrNote: 'Operasyon reddi' }).then(reload)}>
              <XCircle size={16} />
              Red
            </button>
          </div>
        ) : (
          <span className={`status ${row.status === 'ACCEPTED' ? 'success' : 'danger'}`}>{row.status}</span>
        )
      }
    />
  );
}

export function FinancePage() {
  return (
    <ResourcePage
      title="Finans"
      description="Gelir, gider, referans ve net nakit görünümü."
      queryPath="/finance/transactions"
      createPath="/finance/transactions"
      columns={[
        { key: 'code', label: 'Kod' },
        { key: 'direction', label: 'Yön' },
        { key: 'category', label: 'Kategori' },
        { key: 'description', label: 'Açıklama' },
        { key: 'amount', label: 'Tutar' },
        { key: 'reference', label: 'Referans' }
      ]}
      fields={[
        {
          name: 'direction',
          label: 'Yön',
          type: 'select',
          options: [
            { label: 'Gelir', value: 'INCOME' },
            { label: 'Gider', value: 'EXPENSE' }
          ]
        },
        { name: 'category', label: 'Kategori' },
        { name: 'description', label: 'Açıklama' },
        { name: 'amount', label: 'Tutar', type: 'number' },
        { name: 'reference', label: 'Referans' }
      ]}
      afterLoad={(rows) => (
        <div className="metric-strip">
          <span>Gelir: {currency(rows.filter((row) => row.direction === 'INCOME').reduce((sum, row) => sum + Number(row.amount), 0))}</span>
          <span>Gider: {currency(rows.filter((row) => row.direction === 'EXPENSE').reduce((sum, row) => sum + Number(row.amount), 0))}</span>
        </div>
      )}
    />
  );
}

export function ReportsPage() {
  return (
    <ResourcePage
      title="Raporlar"
      description="Karlılık, stok değeri ve satış maliyet kıyasları."
      queryPath="/reports/profitability"
      columns={[
        { key: 'sku', label: 'Kod' },
        { key: 'name', label: 'Ürün' },
        { key: 'revenue', label: 'Ciro' },
        { key: 'estimatedCost', label: 'Tahmini Maliyet' },
        { key: 'margin', label: 'Marj' },
        { key: 'marginRate', label: 'Marj %' }
      ]}
    />
  );
}

export function AuditPage() {
  return (
    <ResourcePage
      title="Audit Trail"
      description="Kim, hangi modülde, hangi varlık üzerinde işlem yaptı."
      queryPath="/audit/logs"
      columns={[
        { key: 'createdAt', label: 'Tarih' },
        { key: 'user.username', label: 'Kullanıcı' },
        { key: 'module', label: 'Modül' },
        { key: 'action', label: 'Aksiyon' },
        { key: 'entity', label: 'Varlık' },
        { key: 'entityId', label: 'ID' }
      ]}
    />
  );
}

export function UsersPage() {
  const roleOptions = [
    'ADMIN',
    'MANAGER',
    'SALES',
    'PURCHASING',
    'PRODUCTION',
    'QUALITY',
    'FINANCE',
    'VIEWER'
  ].map((role) => ({ label: role, value: role }));

  return (
    <ResourcePage
      title="Kullanıcı Yönetimi"
      description="Faz 1 RBAC yönetimi: kullanıcı oluşturma, rol atama ve aktif/pasif kontrolü."
      queryPath="/users"
      createPath="/users"
      columns={[
        { key: 'username', label: 'Kullanıcı' },
        { key: 'displayName', label: 'Ad Soyad' },
        { key: 'role', label: 'Rol' },
        { key: 'active', label: 'Aktif' },
        { key: 'updatedAt', label: 'Güncelleme' }
      ]}
      fields={[
        { name: 'username', label: 'Kullanıcı adı' },
        { name: 'displayName', label: 'Ad Soyad' },
        { name: 'password', label: 'Geçici şifre', type: 'password', placeholder: 'En az 10 karakter' },
        { name: 'role', label: 'Rol', type: 'select', options: roleOptions }
      ]}
      actions={(row, reload) => (
        <button className={`row-action ${row.active ? 'danger' : ''}`} onClick={() => apiPatch(`/users/${row.id}`, { active: !row.active }).then(reload)}>
          {row.active ? 'Pasifleştir' : 'Aktifleştir'}
        </button>
      )}
    />
  );
}

export function CommercialReadinessPage() {
  const [data, setData] = useState<CommercialReadinessSummary | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void apiGet<CommercialReadinessSummary>('/system/readiness')
      .then(setData)
      .catch((err) => setError(err instanceof Error ? err.message : 'Ticari hazırlık bilgisi alınamadı'))
      .finally(() => setLoading(false));
  }, []);

  const readyCount = data?.items.filter((item) => item.status === 'ready').length ?? 0;
  const attentionCount = data?.items.filter((item) => item.status === 'attention').length ?? 0;
  const plannedCount = data?.items.filter((item) => item.status === 'planned').length ?? 0;

  return (
    <div className="page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Commercial Readiness Sprint</p>
          <h1>Ticari Hazırlık</h1>
          <p>Canlı kurulum, lisans, yedekleme, veri aktarımı ve satış öncesi kapanması gereken maddeler.</p>
        </div>
      </div>

      {loading ? <div className="empty-state">Ticari hazırlık bilgisi yükleniyor</div> : null}
      {error ? <div className="error-banner">{error}</div> : null}

      {data ? (
        <>
          <div className="readiness-grid">
            <section className="readiness-card">
              <span>Ürün</span>
              <strong>{data.product} {data.version}</strong>
              <small>{data.edition}</small>
            </section>
            <section className="readiness-card">
              <span>Kurulum Modu</span>
              <strong>{data.deploymentMode}</strong>
              <small>{data.customerName ?? 'Müşteri tanımlı değil'}</small>
            </section>
            <section className="readiness-card">
              <span>Hazır Maddeler</span>
              <strong>{readyCount} / {data.items.length}</strong>
              <small>{attentionCount} dikkat, {plannedCount} planlı</small>
            </section>
            <section className="readiness-card">
              <span>Kurulum ID</span>
              <strong>{data.installationId}</strong>
              <small>{new Date(data.generatedAt).toLocaleString('tr-TR')}</small>
            </section>
          </div>

          <div className="metric-strip">
            <span>Kullanıcı: {data.counts.users}</span>
            <span>Cari: {data.counts.accounts}</span>
            <span>Stok: {data.counts.products}</span>
            <span>Depo: {data.counts.warehouses}</span>
            <span>Audit: {data.counts.auditLogs}</span>
          </div>

          <section className="panel">
            <div className="panel-header">
              <h2>Canlı Satış Öncesi Kontrol Listesi</h2>
            </div>
            <div className="readiness-list">
              {data.items.map((item) => (
                <div className="readiness-row" key={item.key}>
                  <div>
                    <strong>{item.label}</strong>
                    <span>{item.detail}</span>
                  </div>
                  <b className={`status ${statusTone(item.status)}`}>{statusLabel(item.status)}</b>
                </div>
              ))}
            </div>
          </section>
        </>
      ) : null}
    </div>
  );
}

function ProductionGantt({ rows }: { rows: AnyRow[] }) {
  const datedRows = rows.filter((row) => row.plannedStart || row.dueDate);
  if (!datedRows.length) return null;

  const starts = datedRows.map((row) => new Date(row.plannedStart ?? row.createdAt).getTime());
  const ends = datedRows.map((row) => new Date(row.plannedEnd ?? row.dueDate ?? row.plannedStart).getTime());
  const min = Math.min(...starts);
  const max = Math.max(...ends, min + 24 * 60 * 60 * 1000);
  const span = Math.max(1, max - min);

  return (
    <section className="panel">
      <div className="panel-header">
        <h2>Gantt-lite Üretim Planı</h2>
        <CalendarDays size={18} />
      </div>
      <div className="gantt">
        {datedRows.map((row) => {
          const start = new Date(row.plannedStart ?? row.createdAt).getTime();
          const end = new Date(row.plannedEnd ?? row.dueDate ?? row.plannedStart).getTime();
          const left = Math.max(0, ((start - min) / span) * 100);
          const width = Math.max(8, ((end - start) / span) * 100);
          return (
            <div className="gantt-row" key={row.id}>
              <div className="gantt-label">
                <strong>{row.orderNo}</strong>
                <span>{row.product?.name ?? row.productName}</span>
              </div>
              <div className="gantt-track">
                <div className={`gantt-bar ${String(row.status).toLowerCase()}`} style={{ left: `${left}%`, width: `${Math.min(width, 100 - left)}%` }}>
                  {row.status}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function OeeTrendPanel() {
  const [trend, setTrend] = useState<AnyRow | null>(null);

  useEffect(() => {
    void apiGet<AnyRow>('/production/oee/trends').then(setTrend);
  }, []);

  if (!trend?.recordCount) return null;

  const daily = trend.daily ?? [];
  const points = daily.map((row: AnyRow, index: number) => {
    const x = daily.length === 1 ? 50 : (index / Math.max(1, daily.length - 1)) * 100;
    const y = 100 - Math.min(100, Math.max(0, Number(row.oee)));
    return `${x},${y}`;
  });

  return (
    <section className="panel">
      <div className="panel-header">
        <h2>OEE Trend</h2>
        <TrendingUp size={18} />
      </div>
      <div className="oee-trend">
        <div className="trend-chart">
          <svg viewBox="0 0 100 100" role="img" aria-label="OEE trend grafiği">
            <line x1="0" y1="25" x2="100" y2="25" />
            <line x1="0" y1="50" x2="100" y2="50" />
            <line x1="0" y1="75" x2="100" y2="75" />
            <polyline points={points.join(' ')} />
            {points.map((point: string) => {
              const [cx, cy] = point.split(',');
              return <circle key={point} cx={cx} cy={cy} r="2.2" />;
            })}
          </svg>
        </div>
        <div className="machine-scoreboard">
          {(trend.machines ?? []).map((machine: AnyRow) => (
            <div className="machine-score" key={machine.machineName}>
              <div>
                <strong>{machine.machineName}</strong>
                <span>{machine.recordCount} kayıt</span>
              </div>
              <b>{Number(machine.oee).toFixed(1)}%</b>
              <small>A {machine.availability}% · P {machine.performance}% · Q {machine.quality}%</small>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function TraceabilityLots() {
  const [lots, setLots] = useState<AnyRow[]>([]);

  useEffect(() => {
    void apiGet<AnyRow[]>('/traceability/lots').then(setLots);
  }, []);

  return (
    <DataTable
      title="LOT Listesi"
      rows={lots}
      columns={[
        { key: 'lotNo', label: 'LOT' },
        { key: 'product.sku', label: 'Ürün Kodu' },
        { key: 'product.name', label: 'Ürün' },
        { key: 'quantity', label: 'Miktar' },
        { key: 'note', label: 'Not' },
        { key: 'createdAt', label: 'Oluşturma' }
      ]}
    />
  );
}

function useWorkOrderOptions() {
  const [workOrders, setWorkOrders] = useState<AnyRow[]>([]);

  useEffect(() => {
    void apiGet<AnyRow[]>('/production/work-orders').then(setWorkOrders);
  }, []);

  return {
    workOrders: workOrders.map((order) => ({
      label: `${order.orderNo} - ${order.product?.name ?? ''}`,
      value: order.id
    }))
  };
}

function useReferenceOptions() {
  const [accounts, setAccounts] = useState<AnyRow[]>([]);
  const [products, setProducts] = useState<AnyRow[]>([]);

  useEffect(() => {
    void Promise.all([apiGet<AnyRow[]>('/accounts'), apiGet<AnyRow[]>('/inventory/products')]).then(([nextAccounts, nextProducts]) => {
      setAccounts(nextAccounts);
      setProducts(nextProducts);
    });
  }, []);

  return useMemo(
    () => ({
      customers: accounts
        .filter((account) => account.type === 'CUSTOMER' || account.type === 'BOTH')
        .map((account) => ({ label: `${account.code} - ${account.name}`, value: account.id })),
      suppliers: accounts
        .filter((account) => account.type === 'SUPPLIER' || account.type === 'BOTH')
        .map((account) => ({ label: `${account.code} - ${account.name}`, value: account.id })),
      products: products.map((product) => ({ label: `${product.sku} - ${product.name}`, value: product.id }))
    }),
    [accounts, products]
  );
}

function selectField(name: string, label: string, options: Option[]): Field {
  return { name, label, type: 'select', options };
}

function currency(value: number) {
  return new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', maximumFractionDigits: 0 }).format(value);
}

function statusTone(status: ReadinessStatus) {
  if (status === 'ready') return 'success';
  if (status === 'attention') return 'warning';
  return 'info';
}

function statusLabel(status: ReadinessStatus) {
  if (status === 'ready') return 'Hazır';
  if (status === 'attention') return 'Dikkat';
  return 'Planlı';
}
