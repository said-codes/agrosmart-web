import { ShieldCheck } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { formatApiError } from '../api/client';
import { mapaApi } from '../api/recursos';
import { ChipNivel } from '../components/ChipNivel';
import { INPUT_BASE_CLASS } from '../components/CampoFormulario';
import { MapaVeredas } from '../components/MapaVeredas';
import type { MapaCasosResponse, VeredaMapa } from '../types/api';

export function MapaView() {
  const [enfermedad, setEnfermedad] = useState('todas');
  const [cultivo, setCultivo] = useState('todos');
  const [dias, setDias] = useState(30);
  const [modoColor, setModoColor] = useState<'riesgo' | 'casos'>('riesgo');
  const [data, setData] = useState<MapaCasosResponse | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const cargar = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await mapaApi.obtenerCasos({ enfermedad, cultivo, dias });
      setData(res);
      if (res.veredas.length > 0) {
        setSelectedId((prev) =>
          res.veredas.some((v) => v.id === prev) ? prev : res.veredas[0].id,
        );
      } else {
        setSelectedId(null);
      }
    } catch (err) {
      const e = formatApiError(err);
      setError(`[${e.codigo}] ${e.mensaje}`);
    } finally {
      setLoading(false);
    }
  }, [enfermedad, cultivo, dias]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const veredas = data?.veredas ?? [];
  const seleccionada: VeredaMapa | undefined = veredas.find(
    (v) => v.id === selectedId,
  );

  return (
    <div className="space-y-5">
      {/* Barra de filtros */}
      <div className="rounded-2xl border border-[var(--color-line)] bg-[var(--color-surface)] p-4">
        <div className="grid gap-3 md:grid-cols-4">
          <div>
            <label
              htmlFor="filtro-enf"
              className="mb-1 block text-xs font-semibold text-[var(--color-muted)]"
            >
              Enfermedad
            </label>
            <select
              id="filtro-enf"
              value={enfermedad}
              onChange={(e) => setEnfermedad(e.target.value)}
              className={INPUT_BASE_CLASS}
            >
              <option value="todas">Todas las enfermedades</option>
              <option value="Moniliasis">Moniliasis (Cacao)</option>
              <option value="Sigatoka negra">Sigatoka negra (Plátano)</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="filtro-cultivo"
              className="mb-1 block text-xs font-semibold text-[var(--color-muted)]"
            >
              Cultivo
            </label>
            <select
              id="filtro-cultivo"
              value={cultivo}
              onChange={(e) => setCultivo(e.target.value)}
              className={INPUT_BASE_CLASS}
            >
              <option value="todos">Todos los cultivos</option>
              <option value="Cacao">Cacao</option>
              <option value="Plátano">Plátano</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="filtro-dias"
              className="mb-1 block text-xs font-semibold text-[var(--color-muted)]"
            >
              Periodo
            </label>
            <select
              id="filtro-dias"
              value={dias}
              onChange={(e) => setDias(Number(e.target.value))}
              className={INPUT_BASE_CLASS}
            >
              <option value={7}>Últimos 7 días</option>
              <option value={15}>Últimos 15 días</option>
              <option value={30}>Últimos 30 días</option>
            </select>
          </div>

          <div>
            <span className="mb-1 block text-xs font-semibold text-[var(--color-muted)]">
              Colorear mapa por
            </span>
            <div className="flex rounded-[10px] border border-[var(--color-line)] bg-[var(--color-bg)] p-1">
              <button
                type="button"
                onClick={() => setModoColor('riesgo')}
                className={`flex-1 rounded-md py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  modoColor === 'riesgo'
                    ? 'bg-[var(--color-surface)] text-[var(--color-ink)] shadow-xs'
                    : 'text-[var(--color-muted)]'
                }`}
              >
                Riesgo
              </button>
              <button
                type="button"
                onClick={() => setModoColor('casos')}
                className={`flex-1 rounded-md py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  modoColor === 'casos'
                    ? 'bg-[var(--color-surface)] text-[var(--color-ink)] shadow-xs'
                    : 'text-[var(--color-muted)]'
                }`}
              >
                Casos
              </button>
            </div>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--color-line)] pt-3 text-xs text-[var(--color-muted)]">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4 text-[var(--color-primary)]" />
            <span>
              {data?.nota_privacidad ||
                'Privacidad: vista agregada por vereda sin ubicaciones exactas de fincas.'}
            </span>
          </span>
          <span className="font-medium text-[var(--color-ink)]">
            {data?.nota_demo || '[EJEMPLO – por validar]'}
          </span>
        </div>
      </div>

      {error ? (
        <div className="rounded-2xl border border-[#F8C6C6] bg-[var(--color-danger-soft)] p-6 text-sm text-[var(--color-danger)]">
          {error}
        </div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="lg:col-span-8">
            {loading && !data ? (
              <div className="h-[480px] rounded-2xl border border-[var(--color-line)] bg-[#E8EFE5] animate-pulse" />
            ) : (
              <MapaVeredas
                veredas={veredas}
                modoColor={modoColor}
                selectedId={selectedId}
                onSelectVereda={(v) => setSelectedId(v.id)}
              />
            )}
          </div>

          <aside className="lg:col-span-4 flex flex-col rounded-2xl border border-[var(--color-line)] bg-[var(--color-surface)] overflow-hidden">
            <div className="border-b border-[var(--color-line)] px-5 py-4">
              <h2 className="text-sm font-semibold text-[var(--color-ink)]">
                Resumen por vereda ({dias} días)
              </h2>
              <p className="mt-0.5 text-xs text-[var(--color-muted)]">
                Distingue casos confirmados vs. reportes pendientes (RN-11)
              </p>
            </div>

            {seleccionada && (
              <div className="border-b border-[var(--color-line)] bg-[var(--color-primary-soft)]/50 px-5 py-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-[var(--color-ink)]">
                    {seleccionada.nombre}
                  </span>
                  <ChipNivel nivel={seleccionada.riesgo} compact />
                </div>
                <div className="mt-2 grid grid-cols-3 gap-2 text-center text-xs">
                  <div className="rounded-lg bg-[var(--color-surface)] px-2 py-1.5 border border-[var(--color-line)]">
                    <span className="block text-[10px] text-[var(--color-muted)]">
                      Reportados
                    </span>
                    <strong className="text-sm font-bold text-[var(--color-ink)] tabular-nums">
                      {seleccionada.reportados}
                    </strong>
                  </div>
                  <div className="rounded-lg bg-[var(--color-surface)] px-2 py-1.5 border border-[var(--color-line)]">
                    <span className="block text-[10px] text-[var(--color-muted)]">
                      Confirmados
                    </span>
                    <strong className="text-sm font-bold text-[var(--color-danger)] tabular-nums">
                      {seleccionada.confirmados}
                    </strong>
                  </div>
                  <div className="rounded-lg bg-[var(--color-surface)] px-2 py-1.5 border border-[var(--color-line)]">
                    <span className="block text-[10px] text-[var(--color-muted)]">
                      Pendientes
                    </span>
                    <strong className="text-sm font-bold text-[var(--color-warn)] tabular-nums">
                      {seleccionada.pendientes}
                    </strong>
                  </div>
                </div>
              </div>
            )}

            <div className="flex-1 overflow-y-auto divide-y divide-[var(--color-line)] max-h-[340px]">
              {veredas.length === 0 ? (
                <p className="p-6 text-center text-xs text-[var(--color-muted)]">
                  No hay veredas que coincidan con el filtro seleccionado.
                </p>
              ) : (
                veredas.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setSelectedId(v.id)}
                    className={`w-full px-5 py-3 text-left transition-colors cursor-pointer ${
                      v.id === selectedId
                        ? 'bg-[var(--color-primary-soft)]/40'
                        : 'hover:bg-[var(--color-bg)]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-medium text-[var(--color-ink)]">
                        {v.nombre}
                      </span>
                      <ChipNivel nivel={v.riesgo} compact />
                    </div>
                    <div className="mt-1 flex items-center justify-between text-xs text-[var(--color-muted)] tabular-nums">
                      <span>
                        Confirmados: <strong className="text-[var(--color-ink)]">{v.confirmados}</strong> · Pendientes: <strong className="text-[var(--color-ink)]">{v.pendientes}</strong>
                      </span>
                      <span>{v.cultivos.join(', ')}</span>
                    </div>
                  </button>
                ))
              )}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
