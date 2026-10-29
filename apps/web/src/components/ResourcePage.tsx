import { FormEvent, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { Plus, RefreshCcw } from 'lucide-react';
import { apiGet, apiPost } from '../lib/api';
import { AnyRow, Column, DataTable } from './DataTable';

export interface Field {
  name: string;
  label: string;
  type?: 'text' | 'number' | 'select' | 'date' | 'password';
  options?: Array<{ label: string; value: string }>;
  placeholder?: string;
}

export function ResourcePage({
  title,
  description,
  queryPath,
  createPath,
  columns,
  fields,
  actions,
  afterLoad
}: {
  title: string;
  description: string;
  queryPath: string;
  createPath?: string;
  columns: Column[];
  fields?: Field[];
  actions?: (row: AnyRow, reload: () => void) => ReactNode;
  afterLoad?: (rows: AnyRow[]) => ReactNode;
}) {
  const [rows, setRows] = useState<AnyRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = async () => {
    setLoading(true);
    setError(null);
    try {
      setRows(await apiGet<AnyRow[]>(queryPath));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Veri alınamadı');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void reload();
  }, [queryPath]);

  const initialForm = useMemo(
    () => Object.fromEntries((fields ?? []).map((field) => [field.name, field.type === 'number' ? 0 : ''])),
    [fields]
  );
  const [form, setForm] = useState<Record<string, string | number>>(initialForm);

  useEffect(() => setForm(initialForm), [initialForm]);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!createPath) return;
    await apiPost(createPath, form);
    setForm(initialForm);
    await reload();
  };

  return (
    <div className="page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">HubERP Web 1.0</p>
          <h1>{title}</h1>
          <p>{description}</p>
        </div>
        <button className="icon-button" title="Yenile" onClick={reload}>
          <RefreshCcw size={18} />
        </button>
      </div>

      {fields?.length && createPath ? (
        <section className="panel">
          <div className="panel-header">
            <h2>Yeni Kayıt</h2>
          </div>
          <form className="inline-form" onSubmit={submit}>
            {fields.map((field) => (
              <label key={field.name}>
                <span>{field.label}</span>
                {field.type === 'select' ? (
                  <select
                    value={form[field.name] ?? ''}
                    onChange={(event) => setForm((current) => ({ ...current, [field.name]: event.target.value }))}
                    required
                  >
                    <option value="">Seçiniz</option>
                    {(field.options ?? []).map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    type={field.type ?? 'text'}
                    value={form[field.name] ?? ''}
                    placeholder={field.placeholder}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        [field.name]: field.type === 'number' ? Number(event.target.value) : event.target.value
                      }))
                    }
                    required
                  />
                )}
              </label>
            ))}
            <button className="primary-button" type="submit">
              <Plus size={18} />
              Kaydet
            </button>
          </form>
        </section>
      ) : null}

      {error ? <div className="error-banner">{error}</div> : null}
      {afterLoad ? afterLoad(rows) : null}
      <DataTable title={title} rows={loading ? [] : rows} columns={columns} actions={actions ? (row) => actions(row, reload) : undefined} />
    </div>
  );
}
