import { Download } from 'lucide-react';
import type { ReactNode } from 'react';
import { exportRows } from '../lib/exportExcel';

export interface Column {
  key: string;
  label: string;
  render?: (row: AnyRow) => string | number;
}

export type AnyRow = Record<string, any>;

export function DataTable({
  title,
  rows,
  columns,
  actions
}: {
  title: string;
  rows: AnyRow[];
  columns: Column[];
  actions?: (row: AnyRow) => ReactNode;
}) {
  return (
    <section className="panel table-panel">
      <div className="panel-header">
        <h2>{title}</h2>
        <button className="icon-button" title="Excel dışa aktar" onClick={() => exportRows(title, rows)}>
          <Download size={18} />
        </button>
      </div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              {columns.map((column) => (
                <th key={column.key}>{column.label}</th>
              ))}
              {actions ? <th>Aksiyon</th> : null}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id ?? JSON.stringify(row)}>
                {columns.map((column) => (
                  <td key={column.key}>{column.render ? column.render(row) : formatCell(resolvePath(row, column.key))}</td>
                ))}
                {actions ? <td>{actions(row)}</td> : null}
              </tr>
            ))}
            {!rows.length ? (
              <tr>
                <td colSpan={columns.length + (actions ? 1 : 0)} className="empty-cell">
                  Kayıt bulunamadı
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function resolvePath(row: AnyRow, path: string): unknown {
  return path.split('.').reduce((value, key) => (value && typeof value === 'object' ? value[key] : undefined), row);
}

function formatCell(value: unknown): string {
  if (value === null || value === undefined) return '-';
  if (typeof value === 'number') return value.toLocaleString('tr-TR');
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T/.test(value)) return new Date(value).toLocaleString('tr-TR');
  return String(value);
}
