import { Check, EyeOff, Search, XCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import { AppButton } from '../components/AppButton';
import { AppChip } from '../components/AppChip';
import { CampoFormulario, INPUT_BASE_CLASS } from '../components/CampoFormulario';
import { DataTable, type TableColumn } from '../components/DataTable';
import { PanelDetalle } from '../components/PanelDetalle';
import { useAuth } from '../stores/AuthContext';
import { useToast } from '../stores/ToastContext';
import { useReportesStore } from '../stores/reportesStore';
import type { EstadoReporte, ReporteCaso } from '../types/api';
import { formatFechaHora, formatPct } from '../utils/formatters';

type FiltroEstado = 'todos' | EstadoReporte;

export function ReportesView() {
  const { user } = useAuth();
  const { notifySuccess, notifyApiError } = useToast();
  const {
    items,
    conteos,
    nextCursor,
    loading,
    savingId,
    error,
    cargar,
    decidir,
  } = useReportesStore();

  const [estadoFiltro, setEstadoFiltro] = useState<FiltroEstado>('todos');
  const [busqueda, setBusqueda] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [comentario, setComentario] = useState('');

  useEffect(() => {
    cargar({ estado: estadoFiltro, q: busqueda });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [estadoFiltro, busqueda]);

  const selected = items.find((i) => i.id === selectedId) || items[0] || null;

  useEffect(() => {
    if (selected) {
      setSelectedId(selected.id);
      setComentario(selected.comentario_tecnico || '');
    }
  }, [selected?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleDecision = async (
    nuevoEstado: Extract<EstadoReporte, 'confirmado' | 'descartado'>,
  ) => {
    if (!selected) return;
    if (selected.estado !== 'pendiente' && !comentario.trim()) {
      notifyApiError({
        codigo: 'COMENTARIO_REQUERIDO',
        mensaje:
          'Para corregir una decisión previa debes escribir un comentario del técnico.',
      });
      return;
    }

    const res = await decidir({
      id: selected.id,
      estado: nuevoEstado,
      comentario: comentario.trim(),
      revisorNombre: user?.nombre || 'Técnico',
    });

    if (res.ok) {
      notifySuccess(
        nuevoEstado === 'confirmado'
          ? `Caso ${selected.id} confirmado`
          : `Caso ${selected.id} descartado`,
        `Registrado por ${res.updated.revisado_por}`,
      );
    } else {
      notifyApiError(res.error);
    }
  };

  const tabs: Array<{ key: FiltroEstado; label: string; count: number }> = [
    { key: 'todos', label: 'Todos', count: conteos.todos },
    { key: 'pendiente', label: 'Pendientes', count: conteos.pendiente },
    { key: 'confirmado', label: 'Confirmados', count: conteos.confirmado },
    { key: 'descartado', label: 'Descartados', count: conteos.descartado },
  ];

  const columns: TableColumn<ReporteCaso>[] = [
    {
      key: 'fecha',
      header: 'Fecha',
      width: '135px',
      render: (r) => (
        <span className="text-xs text-[var(--color-muted)] tabular-nums">
          {formatFechaHora(r.fecha)}
        </span>
      ),
    },
    {
      key: 'vereda',
      header: 'Vereda',
      render: (r) => (
        <div>
          <p className="text-sm font-medium text-[var(--color-ink)] truncate">
            {r.vereda_nombre}
          </p>
          <p className="text-[11px] text-[var(--color-muted)] tabular-nums">
            {r.id}
          </p>
        </div>
      ),
    },
    {
      key: 'cultivo',
      header: 'Cultivo',
      width: '95px',
      render: (r) => (
        <AppChip tone={r.cultivo === 'Cacao' ? 'cacao' : 'success'}>
          {r.cultivo}
        </AppChip>
      ),
    },
    {
      key: 'enfermedad',
      header: 'Modelo',
      width: '130px',
      render: (r) => <span className="text-sm">{r.enfermedad_modelo}</span>,
    },
    {
      key: 'confianza',
      header: 'Confianza',
      align: 'right',
      width: '90px',
      render: (r) => (
        <span className="text-xs font-semibold tabular-nums">
          {formatPct(r.confianza)}
        </span>
      ),
    },
    {
      key: 'estado',
      header: 'Estado',
      width: '115px',
      render: (r) => (
        <AppChip
          tone={
            r.estado === 'confirmado'
              ? 'danger'
              : r.estado === 'descartado'
                ? 'neutral'
                : 'warn'
          }
        >
          {r.estado === 'confirmado'
            ? 'Confirmado'
            : r.estado === 'descartado'
              ? 'Descartado'
              : 'Pendiente'}
        </AppChip>
      ),
    },
    {
      key: 'acciones',
      header: 'Acción',
      width: '95px',
      align: 'right',
      render: (r) => (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setSelectedId(r.id);
            setComentario(r.comentario_tecnico || '');
          }}
          className="text-xs font-semibold text-[var(--color-primary)] hover:underline cursor-pointer"
        >
          Revisar
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      {/* Barra superior de filtros */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--color-line)] bg-[var(--color-surface)] p-4">
        <div className="flex flex-wrap items-center gap-1.5 rounded-xl bg-[var(--color-bg)] p-1">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setEstadoFiltro(tab.key)}
              className={`inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                estadoFiltro === tab.key
                  ? 'bg-[var(--color-surface)] text-[var(--color-ink)] shadow-xs'
                  : 'text-[var(--color-muted)] hover:text-[var(--color-ink)]'
              }`}
            >
              <span>{tab.label}</span>
              <span className="tabular-nums text-[11px] opacity-75">
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[var(--color-muted)]" />
          <input
            type="search"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar por vereda, enfermedad o ID..."
            className={`${INPUT_BASE_CLASS} pl-9`}
          />
        </div>
      </div>

      {/* Tabla + Panel de detalle */}
      <div className="grid gap-6 xl:grid-cols-12 items-start">
        <div className="xl:col-span-7 space-y-3">
          <DataTable
            columns={columns}
            rows={items}
            rowKey={(r) => r.id}
            selectedKey={selected?.id || null}
            onSelectRow={(r) => {
              setSelectedId(r.id);
              setComentario(r.comentario_tecnico || '');
            }}
            loading={loading && items.length === 0}
            error={error}
            onRetry={() => cargar({ estado: estadoFiltro, q: busqueda })}
            emptyTitle="No hay reportes en esta vista"
            emptyDescription="Prueba cambiando el filtro de estado o el término de búsqueda."
          />

          {nextCursor && (
            <div className="flex justify-center pt-1">
              <AppButton
                variant="secundario"
                size="sm"
                loading={loading}
                onClick={() =>
                  cargar({ estado: estadoFiltro, q: busqueda, append: true })
                }
              >
                Cargar más reportes
              </AppButton>
            </div>
          )}
        </div>

        <div className="xl:col-span-5">
          {selected ? (
            <PanelDetalle
              titulo={`Reporte ${selected.id}`}
              subtitulo={`${selected.vereda_nombre} · ${formatFechaHora(selected.fecha)}`}
              footer={
                <div className="flex flex-wrap items-center justify-end gap-2.5">
                  <AppButton
                    variant="secundario"
                    loading={savingId === selected.id}
                    onClick={() => handleDecision('descartado')}
                  >
                    <XCircle className="h-4 w-4 text-[var(--color-muted)]" />
                    <span>Descartar</span>
                  </AppButton>
                  <AppButton
                    variant="primario"
                    loading={savingId === selected.id}
                    onClick={() => handleDecision('confirmado')}
                  >
                    <Check className="h-4 w-4" />
                    <span>Confirmar caso</span>
                  </AppButton>
                </div>
              }
            >
              {/* Fotografía sujeta a autorización estricta */}
              {selected.autorizo_foto && selected.foto_url ? (
                <div className="overflow-hidden rounded-xl border border-[var(--color-line)] bg-[#EDF1EB]">
                  <img
                    src={selected.foto_url}
                    alt={`Evidencia de ${selected.cultivo} en ${selected.vereda_nombre}`}
                    referrerPolicy="no-referrer"
                    className="h-52 w-full object-cover"
                  />
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[var(--color-line)] bg-[var(--color-bg)] px-4 py-8 text-center">
                  <EyeOff className="h-6 w-6 text-[var(--color-muted)]" />
                  <p className="mt-2 text-xs font-semibold text-[var(--color-ink)]">
                    Fotografía oculta por privacidad
                  </p>
                  <p className="mt-0.5 text-[11px] text-[var(--color-muted)]">
                    El productor no autorizó compartir la imagen en el panel.
                  </p>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3 rounded-xl border border-[var(--color-line)] bg-[#F9FBF8] p-3.5 text-xs">
                <div>
                  <span className="text-[var(--color-muted)]">Vereda</span>
                  <p className="mt-0.5 font-semibold text-[var(--color-ink)]">
                    {selected.vereda_nombre}
                  </p>
                </div>
                <div>
                  <span className="text-[var(--color-muted)]">Cultivo</span>
                  <p className="mt-0.5 font-semibold text-[var(--color-ink)]">
                    {selected.cultivo}
                  </p>
                </div>
                <div>
                  <span className="text-[var(--color-muted)]">
                    Resultado del modelo
                  </span>
                  <p className="mt-0.5 font-semibold text-[var(--color-ink)]">
                    {selected.enfermedad_modelo} ({formatPct(selected.confianza)})
                  </p>
                </div>
                <div>
                  <span className="text-[var(--color-muted)]">Estado actual</span>
                  <p className="mt-0.5 font-semibold capitalize text-[var(--color-ink)]">
                    {selected.estado}
                  </p>
                </div>
              </div>

              {selected.revisado_por && (
                <div className="rounded-xl bg-[var(--color-primary-soft)]/50 px-3.5 py-2.5 text-xs text-[var(--color-primary-dark)]">
                  <p className="font-semibold">
                    Última revisión: {selected.revisado_por}
                  </p>
                  <p className="text-[11px] opacity-85">
                    {formatFechaHora(selected.revisado_en)} · Para corregir una
                    decisión anterior deja un comentario explicativo.
                  </p>
                </div>
              )}

              <CampoFormulario
                label="Comentario del técnico"
                htmlFor="comentario-tecnico"
                required={selected.estado !== 'pendiente'}
                hint={
                  selected.estado !== 'pendiente'
                    ? 'Obligatorio para corregir una decisión ya registrada.'
                    : 'Observaciones de campo, severidad o manejo sugerido.'
                }
              >
                <textarea
                  id="comentario-tecnico"
                  rows={3}
                  value={comentario}
                  onChange={(e) => setComentario(e.target.value)}
                  className={INPUT_BASE_CLASS}
                  placeholder="Ej: Esporulación activa en mazorcas jóvenes, requiere remoción semanal..."
                />
              </CampoFormulario>
            </PanelDetalle>
          ) : (
            <div className="rounded-2xl border border-[var(--color-line)] bg-[var(--color-surface)] p-8 text-center text-xs text-[var(--color-muted)]">
              Selecciona un reporte de la lista para revisar el detalle y emitir
              tu concepto técnico.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
