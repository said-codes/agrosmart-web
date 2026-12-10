import type { ReactNode } from 'react';

export interface TableColumn<T> {
  key: string;
  header: string;
  width?: string;
  align?: 'left' | 'right' | 'center';
  render: (row: T) => ReactNode;
}

interface DataTableProps<T> {
  columns: TableColumn<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  selectedKey?: string | null;
  onSelectRow?: (row: T) => void;
  loading?: boolean;
  error?: string | null;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyAction?: ReactNode;
  onRetry?: () => void;
}

export function DataTable<T>({
  columns,
  rows,
  rowKey,
  selectedKey,
  onSelectRow,
  loading = false,
  error = null,
  emptyTitle = 'Sin registros disponibles',
  emptyDescription = 'Ajusta los filtros o crea un nuevo registro.',
  emptyAction,
  onRetry,
}: DataTableProps<T>) {
  if (error) {
    return (
      <div className="rounded-2xl border border-[#F8C6C6] bg-[var(--color-danger-soft)] p-6 text-center">
        <p className="text-sm font-semibold text-[var(--color-danger)]">
          No se pudieron cargar los datos
        </p>
        <p className="mt-1 text-xs text-[var(--color-ink)]">{error}</p>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="mt-3 rounded-lg bg-[var(--color-danger)] px-3.5 py-1.5 text-xs font-medium text-white hover:bg-[#a61f1f] cursor-pointer"
          >
            Reintentar
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-[var(--color-line)] bg-[var(--color-surface)]">
      <div className="overflow-x-auto">
        <table className="w-full table-fixed border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-[var(--color-line)] bg-[#F5F7F4]">
              {columns.map((col) => (
                <th
                  key={col.key}
                  style={col.width ? { width: col.width } : undefined}
                  className={`px-4 py-3 text-xs font-semibold text-[var(--color-muted)] ${
                    col.align === 'right'
                      ? 'text-right'
                      : col.align === 'center'
                        ? 'text-center'
                        : 'text-left'
                  }`}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--color-line)]">
            {loading ? (
              Array.from({ length: 5 }).map((_, idx) => (
                <tr key={`skel-${idx}`}>
                  {columns.map((col) => (
                    <td key={col.key} className="px-4 py-3.5">
                      <div className="h-4 w-4/5 rounded bg-[#EEF2EC] animate-pulse" />
                    </td>
                  ))}
                </tr>
              ))
            ) : rows.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length}
                  className="px-6 py-12 text-center"
                >
                  <p className="text-sm font-semibold text-[var(--color-ink)]">
                    {emptyTitle}
                  </p>
                  <p className="mt-1 text-xs text-[var(--color-muted)]">
                    {emptyDescription}
                  </p>
                  {emptyAction && <div className="mt-4">{emptyAction}</div>}
                </td>
              </tr>
            ) : (
              rows.map((row) => {
                const key = rowKey(row);
                const isSelected = selectedKey === key;
                return (
                  <tr
                    key={key}
                    onClick={onSelectRow ? () => onSelectRow(row) : undefined}
                    className={`transition-colors ${
                      onSelectRow ? 'cursor-pointer' : ''
                    } ${
                      isSelected
                        ? 'bg-[var(--color-primary-soft)]/70'
                        : 'hover:bg-[#F9FBF8]'
                    }`}
                  >
                    {columns.map((col) => (
                      <td
                        key={col.key}
                        className={`px-4 py-3 align-middle text-[var(--color-ink)] ${
                          col.align === 'right'
                            ? 'text-right tabular-nums'
                            : col.align === 'center'
                              ? 'text-center'
                              : 'text-left'
                        }`}
                      >
                        {col.render(row)}
                      </td>
                    ))}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
