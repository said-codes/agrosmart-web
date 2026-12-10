import {
  Activity,
  AlertTriangle,
  ArrowRight,
  FileCheck2,
  Users,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { formatApiError } from '../api/client';
import { tableroApi } from '../api/recursos';
import { AppButton } from '../components/AppButton';
import { AppChip } from '../components/AppChip';
import { ChipNivel } from '../components/ChipNivel';
import { DataTable, type TableColumn } from '../components/DataTable';
import { GraficoBarras } from '../components/GraficoBarras';
import { KpiCard } from '../components/KpiCard';
import type { AppPath } from '../router/routes';
import type { ReporteResumen, TableroResponse } from '../types/api';
import { formatFechaHora, formatNumero } from '../utils/formatters';

export function TableroView({
  onNavigate,
}: {
  onNavigate: (path: AppPath) => void;
}) {
  const [data, setData] = useState<TableroResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const cargar = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await tableroApi.obtener();
      setData(res);
    } catch (err) {
      const e = formatApiError(err);
      setError(`[${e.codigo}] ${e.mensaje}`);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const kpis = data?.kpis;
  const semanas = data?.diagnosticos_por_semana ?? [];
  const casosVereda = data?.casos_por_vereda_30d ?? [];
  const riesgos = data?.riesgo_veredas ?? [];
  const ultimos = data?.ultimos_reportes ?? [];

  const columnasUltimos: TableColumn<ReporteResumen>[] = [
    {
      key: 'fecha',
      header: 'Fecha',
      width: '140px',
      render: (r) => (
        <span className="text-xs text-[var(--color-muted)] tabular-nums">
          {formatFechaHora(r.fecha)}
        </span>
      ),
    },
    {
      key: 'vereda',
      header: 'Vereda',
      render: (r) => <span className="font-medium">{r.vereda_nombre}</span>,
    },
    {
      key: 'cultivo',
      header: 'Cultivo',
      width: '100px',
      render: (r) => (
        <AppChip tone={r.cultivo === 'Cacao' ? 'cacao' : 'success'}>
          {r.cultivo}
        </AppChip>
      ),
    },
    {
      key: 'enfermedad',
      header: 'Modelo',
      render: (r) => <span>{r.enfermedad_modelo}</span>,
    },
    {
      key: 'estado',
      header: 'Estado',
      width: '125px',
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
  ];

  if (error && !data) {
    return (
      <div className="rounded-2xl border border-[#F8C6C6] bg-[var(--color-danger-soft)] p-6">
        <p className="text-sm font-semibold text-[var(--color-danger)]">
          Error al cargar el tablero
        </p>
        <p className="mt-1 text-xs text-[var(--color-ink)]">{error}</p>
        <AppButton className="mt-4" variant="peligro" size="sm" onClick={cargar}>
          Reintentar
        </AppButton>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--color-line)] bg-[var(--color-surface)] px-5 py-3 text-xs text-[var(--color-muted)]">
        <span>
          Indicadores consolidados de vigilancia en Curumaní{' '}
          <strong className="text-[var(--color-ink)]">
            {data?.nota_demo || '[EJEMPLO – por validar]'}
          </strong>
        </span>
        <AppButton variant="secundario" size="sm" onClick={cargar} loading={loading}>
          Actualizar datos
        </AppButton>
      </div>

      {/* 4 KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          loading={loading}
          titulo="Diagnósticos (7 días)"
          valor={formatNumero(kpis?.diagnosticos_7d)}
          variacion={
            kpis
              ? {
                  texto: `${kpis.variacion_7d_pct >= 0 ? '+' : ''}${kpis.variacion_7d_pct}%`,
                  positiva: kpis.variacion_7d_pct >= 0,
                }
              : undefined
          }
          subtitulo="vs. semana anterior"
          icono={<Activity className="h-4 w-4" />}
        />
        <KpiCard
          loading={loading}
          titulo="Casos confirmados"
          valor={formatNumero(kpis?.casos_confirmados)}
          subtitulo={`${formatNumero(kpis?.casos_pendientes)} pendientes de revisión`}
          icono={<FileCheck2 className="h-4 w-4" />}
        />
        <KpiCard
          loading={loading}
          titulo="Veredas en riesgo alto"
          valor={formatNumero(kpis?.veredas_riesgo_alto)}
          subtitulo={`de ${formatNumero(kpis?.total_veredas)} veredas monitoreadas`}
          icono={<AlertTriangle className="h-4 w-4" />}
        />
        <KpiCard
          loading={loading}
          titulo="Usuarios activos"
          valor={formatNumero(kpis?.usuarios_activos)}
          subtitulo="productores y personal"
          icono={<Users className="h-4 w-4" />}
        />
      </div>

      {/* Gráficos de barras */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-[var(--color-line)] bg-[var(--color-surface)] p-5">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-[var(--color-ink)]">
                Diagnósticos por semana
              </h2>
              <p className="text-xs text-[var(--color-muted)]">
                Total enviados desde la app móvil frente a casos confirmados
              </p>
            </div>
          </div>
          {loading ? (
            <div className="h-[240px] rounded-xl bg-[#F2F5F0] animate-pulse" />
          ) : semanas.length === 0 ? (
            <p className="py-16 text-center text-xs text-[var(--color-muted)]">
              Sin historial semanal disponible.
            </p>
          ) : (
            <GraficoBarras
              labels={semanas.map((s) => s.semana)}
              series={[
                {
                  label: 'Total diagnósticos',
                  data: semanas.map((s) => s.total),
                  color: '#81C784',
                },
                {
                  label: 'Confirmados',
                  data: semanas.map((s) => s.confirmados),
                  color: '#2E7D32',
                },
              ]}
            />
          )}
        </section>

        <section className="rounded-2xl border border-[var(--color-line)] bg-[var(--color-surface)] p-5">
          <div className="mb-4">
            <h2 className="text-sm font-semibold text-[var(--color-ink)]">
              Casos por vereda (30 días)
            </h2>
            <p className="text-xs text-[var(--color-muted)]">
              Distinción entre reportes recibidos y casos confirmados (RN-11)
            </p>
          </div>
          {loading ? (
            <div className="h-[240px] rounded-xl bg-[#F2F5F0] animate-pulse" />
          ) : casosVereda.length === 0 ? (
            <p className="py-16 text-center text-xs text-[var(--color-muted)]">
              Sin casos reportados en los últimos 30 días.
            </p>
          ) : (
            <GraficoBarras
              labels={casosVereda.map((v) => v.vereda)}
              series={[
                {
                  label: 'Reportados',
                  data: casosVereda.map((v) => v.reportados),
                  color: '#D97706',
                },
                {
                  label: 'Confirmados',
                  data: casosVereda.map((v) => v.confirmados),
                  color: '#C62828',
                },
              ]}
            />
          )}
        </section>
      </div>

      {/* Riesgo actual por vereda + Últimos reportes */}
      <div className="grid gap-6 xl:grid-cols-12">
        <section className="xl:col-span-5 rounded-2xl border border-[var(--color-line)] bg-[var(--color-surface)] p-5">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-[var(--color-ink)]">
                Riesgo climático actual por vereda
              </h2>
              <p className="text-xs text-[var(--color-muted)]">
                Calculado en el backend con los umbrales vigentes
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/clima')}
              className="inline-flex items-center gap-1 text-xs font-medium text-[var(--color-primary)] hover:underline cursor-pointer"
            >
              <span>Ver clima</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {loading ? (
            <div className="space-y-2.5">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="h-12 rounded-xl bg-[#F2F5F0] animate-pulse"
                />
              ))}
            </div>
          ) : riesgos.length === 0 ? (
            <p className="py-8 text-center text-xs text-[var(--color-muted)]">
              No hay veredas configuradas.
            </p>
          ) : (
            <ul className="divide-y divide-[var(--color-line)]">
              {riesgos.map((r) => (
                <li
                  key={r.vereda_id}
                  className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[var(--color-ink)] truncate">
                      {r.vereda}
                    </p>
                    <p className="text-xs text-[var(--color-muted)] tabular-nums">
                      Hum. {r.humedad_actual}% · Lluvia 48h {r.lluvia_48h} mm ·{' '}
                      {r.temp_actual} °C
                    </p>
                  </div>
                  <ChipNivel nivel={r.nivel} compact />
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="xl:col-span-7 space-y-3">
          <div className="flex items-center justify-between gap-2 px-1">
            <div>
              <h2 className="text-sm font-semibold text-[var(--color-ink)]">
                Últimos reportes recibidos
              </h2>
              <p className="text-xs text-[var(--color-muted)]">
                Selecciona la cola completa en Reportes de casos para confirmar o descartar
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/reportes')}
              className="inline-flex items-center gap-1 text-xs font-medium text-[var(--color-primary)] hover:underline cursor-pointer"
            >
              <span>Ir a revisión</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <DataTable
            columns={columnasUltimos}
            rows={ultimos}
            rowKey={(r) => r.id}
            loading={loading}
            onSelectRow={() => onNavigate('/reportes')}
            emptyTitle="Aún no hay reportes registrados"
            emptyDescription="Los diagnósticos enviados desde la app aparecerán aquí."
          />
        </section>
      </div>
    </div>
  );
}
