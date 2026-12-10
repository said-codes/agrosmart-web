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
      <div className="rounded-[16px] border border-[#F8C6C6] bg-[var(--danger-soft)] p-6 text-center">
        <p className="text-sm font-bold text-[var(--danger)]">
          No se pudieron cargar los datos
        </p>
        <p className="mt-1 text-[14px] text-[var(--ink)]">{error}</p>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="mt-3 rounded-[14px] bg-[var(--danger)] px-4 py-2 text-xs font-semibold text-white hover:bg-[#a61f1f] cursor-pointer"
          >
            Reintentar
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="agro-card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full table-fixed border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-[var(--line)] bg-[var(--bg)]">
              {columns.map((col) => (
                <th
                  key={col.key}
                  style={col.width ? { width: col.width } : undefined}
                  className={`px-4 py-3.5 text-[12px] font-semibold uppercase tracking-[0.5px] text-[var(--muted)] ${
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
          <tbody className="divide-y divide-[var(--line)]">
            {loading ? (
              Array.from({ length: 5 }).map((_, idx) => (
                <tr key={`skel-${idx}`} className="h-[56px]">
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
                  <p className="text-sm font-bold text-[var(--ink)]">
                    {emptyTitle}
                  </p>
                  <p className="mt-1 text-[14px] text-[var(--muted)]">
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
                    className={`min-h-[56px] transition-colors ${
                      onSelectRow ? 'cursor-pointer' : ''
                    } ${
                      isSelected
                        ? 'bg-[var(--primary-soft)]'
                        : 'hover:bg-[var(--bg)]/60'
                    }`}
                  >
                    {columns.map((col) => (
                      <td
                        key={col.key}
                        className={`px-4 py-3.5 align-middle text-[var(--ink)] ${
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
