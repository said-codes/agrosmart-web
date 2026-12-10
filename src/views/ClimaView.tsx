import { Droplets, CloudRain, Thermometer } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { formatApiError } from '../api/client';
import { climaApi, veredasApi } from '../api/recursos';
import { AppChip } from '../components/AppChip';
import { ChipNivel } from '../components/ChipNivel';
import { INPUT_BASE_CLASS } from '../components/CampoFormulario';
import { DataTable, type TableColumn } from '../components/DataTable';
import { GraficoLineas } from '../components/GraficoLineas';
import type { ClimaLectura, ClimaResponse, VeredaContacto } from '../types/api';
import { formatFechaHora, formatHora } from '../utils/formatters';

export function ClimaView() {
  const [veredas, setVeredas] = useState<VeredaContacto[]>([]);
  const [veredaId, setVeredaId] = useState<string>('ver-san-sebastian');
  const [rango, setRango] = useState<'24h' | '7d' | '30d'>('7d');
  const [data, setData] = useState<ClimaResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    veredasApi
      .listar()
      .then((list) => {
        setVeredas(list);
        if (list.length > 0 && !list.some((v) => v.id === veredaId)) {
          setVeredaId(list[0].id);
        }
      })
      .catch(() => {
        // Manejar en vista principal si falla
      });
  }, [veredaId]);

  const cargar = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await climaApi.obtener(veredaId, rango);
      setData(res);
    } catch (err) {
      const e = formatApiError(err);
      setError(`[${e.codigo}] ${e.mensaje}`);
    } finally {
      setLoading(false);
    }
  }, [veredaId, rango]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const serie = data?.serie ?? [];
  const labels = serie.map((s) =>
    rango === '24h' ? formatHora(s.fecha) : formatFechaHora(s.fecha),
  );

  const columnasLecturas: TableColumn<ClimaLectura>[] = [
    {
      key: 'fecha',
      header: 'Fecha y hora',
      render: (l) => (
        <span className="text-xs tabular-nums">{formatFechaHora(l.fecha)}</span>
      ),
    },
    {
      key: 'temp',
      header: 'Temperatura',
      align: 'right',
      width: '120px',
      render: (l) => <span className="tabular-nums">{l.temperatura_c} °C</span>,
    },
    {
      key: 'humedad',
      header: 'Humedad',
      align: 'right',
      width: '110px',
      render: (l) => <span className="tabular-nums">{l.humedad_pct}%</span>,
    },
    {
      key: 'lluvia',
      header: 'Lluvia',
      align: 'right',
      width: '110px',
      render: (l) => <span className="tabular-nums">{l.lluvia_mm} mm</span>,
    },
    {
      key: 'fuente',
      header: 'Fuente',
      width: '130px',
      render: (l) => (
        <AppChip tone={l.fuente === 'IDEAM' ? 'info' : 'neutral'}>
          {l.fuente}
        </AppChip>
      ),
    },
    {
      key: 'riesgo',
      header: 'Riesgo',
      width: '135px',
      render: (l) => <ChipNivel nivel={l.riesgo} compact />,
    },
  ];

  const hoy = data?.riesgo_hoy;

  return (
    <div className="space-y-6">
      {/* Controles de vereda y rango */}
      <div className="flex flex-wrap items-end justify-between gap-4 rounded-2xl border border-[var(--color-line)] bg-[var(--color-surface)] p-4">
        <div className="flex flex-wrap items-end gap-4">
          <div className="w-64">
            <label
              htmlFor="clima-vereda"
              className="mb-1 block text-xs font-semibold text-[var(--color-muted)]"
            >
              Vereda monitoreada
            </label>
            <select
              id="clima-vereda"
              value={veredaId}
              onChange={(e) => setVeredaId(e.target.value)}
              className={INPUT_BASE_CLASS}
            >
              {(veredas.length > 0
                ? veredas
                : [{ id: 'ver-san-sebastian', nombre: 'San Sebastián' }]
              ).map((v) => (
                <option key={v.id} value={v.id}>
                  {v.nombre}
                </option>
              ))}
            </select>
          </div>

          <div>
            <span className="mb-1 block text-xs font-semibold text-[var(--color-muted)]">
              Rango temporal
            </span>
            <div className="flex rounded-[10px] border border-[var(--color-line)] bg-[var(--color-bg)] p-1">
              {(['24h', '7d', '30d'] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRango(r)}
                  className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    rango === r
                      ? 'bg-[var(--color-surface)] text-[var(--color-ink)] shadow-xs'
                      : 'text-[var(--color-muted)]'
                  }`}
                >
                  {r === '24h' ? '24 h' : r === '7d' ? '7 días' : '30 días'}
                </button>
              ))}
            </div>
          </div>
        </div>

        <span className="text-xs font-medium text-[var(--color-muted)]">
          {data?.nota_demo || '[EJEMPLO – por validar]'}
        </span>
      </div>

      {/* Tarjeta de riesgo hoy + gráfico */}
      <div className="grid gap-6 lg:grid-cols-12">
        <section className="lg:col-span-4 rounded-2xl border border-[var(--color-line)] bg-[var(--color-surface)] p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-[var(--color-ink)]">
                Riesgo de hoy · {data?.vereda_nombre || '—'}
              </h2>
              {hoy && <ChipNivel nivel={hoy.nivel} />}
            </div>

            {/* Medidor de tres tramos */}
            <div className="mt-5">
              <div className="grid grid-cols-3 gap-1.5">
                <div
                  className={`h-2.5 rounded-l-full ${
                    hoy?.nivel === 'bajo'
                      ? 'bg-[#2E7D32]'
                      : 'bg-[#2E7D32]/25'
                  }`}
                />
                <div
                  className={`h-2.5 ${
                    hoy?.nivel === 'medio'
                      ? 'bg-[#F59E0B]'
                      : 'bg-[#F59E0B]/25'
                  }`}
                />
                <div
                  className={`h-2.5 rounded-r-full ${
                    hoy?.nivel === 'alto'
                      ? 'bg-[#C62828]'
                      : 'bg-[#C62828]/25'
                  }`}
                />
              </div>
              <div className="mt-1.5 flex justify-between text-[11px] text-[var(--color-muted)]">
                <span>Bajo</span>
                <span>Medio</span>
                <span>Alto</span>
              </div>
            </div>

            {hoy && (
              <>
                <div className="mt-5 grid grid-cols-3 gap-2">
                  <div className="rounded-xl bg-[var(--color-bg)] p-3">
                    <div className="flex items-center gap-1 text-[11px] text-[var(--color-muted)]">
                      <Thermometer className="h-3.5 w-3.5" />
                      <span>Temp.</span>
                    </div>
                    <p className="mt-1 text-base font-bold text-[var(--color-ink)] tabular-nums">
                      {hoy.temperatura_c} °C
                    </p>
                  </div>
                  <div className="rounded-xl bg-[var(--color-bg)] p-3">
                    <div className="flex items-center gap-1 text-[11px] text-[var(--color-muted)]">
                      <Droplets className="h-3.5 w-3.5" />
                      <span>Humedad</span>
                    </div>
                    <p className="mt-1 text-base font-bold text-[var(--color-ink)] tabular-nums">
                      {hoy.humedad_pct}%
                    </p>
                  </div>
                  <div className="rounded-xl bg-[var(--color-bg)] p-3">
                    <div className="flex items-center gap-1 text-[11px] text-[var(--color-muted)]">
                      <CloudRain className="h-3.5 w-3.5" />
                      <span>Lluvia 48h</span>
                    </div>
                    <p className="mt-1 text-base font-bold text-[var(--color-ink)] tabular-nums">
                      {hoy.lluvia_48h_mm} mm
                    </p>
                  </div>
                </div>

                <div className="mt-4 rounded-xl border border-[var(--color-line)] bg-[#F9FBF8] p-3.5 text-xs">
                  <p className="font-semibold text-[var(--color-ink)]">
                    Regla aplicada ({hoy.enfermedad_critica})
                  </p>
                  <p className="mt-1 leading-relaxed text-[var(--color-muted)]">
                    {hoy.regla_aplicada}
                  </p>
                </div>
              </>
            )}
          </div>
        </section>

        <section className="lg:col-span-8 rounded-2xl border border-[var(--color-line)] bg-[var(--color-surface)] p-5">
          <div className="mb-3">
            <h2 className="text-sm font-semibold text-[var(--color-ink)]">
              Serie de temperatura y humedad relativa
            </h2>
            <p className="text-xs text-[var(--color-muted)]">
              Lecturas de monitoreo correspondientes al rango seleccionado (
              {rango === '24h' ? '24 horas' : rango === '7d' ? '7 días' : '30 días'})
            </p>
          </div>
          {loading ? (
            <div className="h-[260px] rounded-xl bg-[#F2F5F0] animate-pulse" />
          ) : (
            <GraficoLineas
              labels={labels}
              dualAxis
              yLabel="Temperatura (°C)"
              y1Label="Humedad (%)"
              series={[
                {
                  label: 'Temperatura (°C)',
                  data: serie.map((s) => s.temperatura_c),
                  color: '#6D4C41',
                  yAxisID: 'y',
                },
                {
                  label: 'Humedad relativa (%)',
                  data: serie.map((s) => s.humedad_pct),
                  color: '#2E7D32',
                  yAxisID: 'y1',
                  fill: true,
                },
              ]}
            />
          )}
        </section>
      </div>

      {/* Tabla de últimas lecturas */}
      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-[var(--color-ink)] px-1">
          Últimas lecturas agroclimáticas
        </h2>
        <DataTable
          columns={columnasLecturas}
          rows={data?.ultimas_lecturas ?? []}
          rowKey={(l) => l.id}
          loading={loading}
          error={error}
          onRetry={cargar}
          emptyTitle="Sin lecturas registradas"
          emptyDescription="No se encontraron lecturas para el rango seleccionado."
        />
      </section>
    </div>
  );
}
