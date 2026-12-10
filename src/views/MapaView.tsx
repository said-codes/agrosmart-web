import { ShieldCheck } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { formatApiError } from '../api/client';
import { mapaApi } from '../api/recursos';
import { FilterChip } from '../components/AppChip';
import { INPUT_BASE_CLASS } from '../components/CampoFormulario';
import { ChipNivel } from '../components/ChipNivel';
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
      {/* Barra de filtros con chips en forma de píldora */}
      <div className="agro-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            {[
              { val: 'todas', label: 'Todas' },
              { val: 'Moniliasis', label: 'Moniliasis' },
              { val: 'Sigatoka negra', label: 'Sigatoka negra' },
            ].map((op) => (
              <FilterChip
                key={op.val}
                active={enfermedad === op.val}
                onClick={() => setEnfermedad(op.val)}
              >
                {op.label}
              </FilterChip>
            ))}

            <span
              aria-hidden="true"
              className="mx-1 h-5 w-px bg-[var(--line)] hidden sm:inline-block"
            />

            {[7, 15, 30].map((d) => (
              <FilterChip
                key={d}
                active={dias === d}
                onClick={() => setDias(d)}
              >
                {d} días
              </FilterChip>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <select
              aria-label="Cultivo"
              value={cultivo}
              onChange={(e) => setCultivo(e.target.value)}
              className={`${INPUT_BASE_CLASS} !w-44`}
            >
              <option value="todos">Todos los cultivos</option>
              <option value="Cacao">Cacao</option>
              <option value="Plátano">Plátano</option>
            </select>

            <div className="flex items-center gap-1.5">
              <FilterChip
                active={modoColor === 'riesgo'}
                onClick={() => setModoColor('riesgo')}
              >
                Por riesgo
              </FilterChip>
              <FilterChip
                active={modoColor === 'casos'}
                onClick={() => setModoColor('casos')}
              >
                Por casos
              </FilterChip>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--line)] pt-3 text-[14px] text-[var(--muted)]">
          <span className="inline-flex items-center gap-1.5 text-xs">
            <ShieldCheck className="h-4 w-4 text-[var(--primary)]" />
            <span>
              {data?.nota_privacidad ||
                'Privacidad: vista agregada por vereda sin ubicaciones exactas de fincas.'}
            </span>
          </span>
          <span className="text-xs font-semibold text-[var(--ink)]">
            {data?.nota_demo || '[EJEMPLO – por validar]'}
          </span>
        </div>
      </div>

      {error ? (
        <div className="rounded-[16px] border border-[#F8C6C6] bg-[var(--danger-soft)] p-6 text-sm text-[var(--danger)]">
          {error}
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8">
            {loading && !data ? (
              <div className="h-[480px] rounded-[16px] border border-[var(--line)] bg-[#E8EFE5] animate-pulse" />
            ) : (
              <MapaVeredas
                veredas={veredas}
                modoColor={modoColor}
                selectedId={selectedId}
                onSelectVereda={(v) => setSelectedId(v.id)}
              />
            )}
          </div>

          <aside className="agro-card lg:col-span-4 flex flex-col overflow-hidden">
            <div className="border-b border-[var(--line)] px-6 py-4">
              <h2 className="text-base font-bold text-[var(--ink)]">
                Resumen por vereda ({dias} días)
              </h2>
              <p className="mt-0.5 text-[14px] text-[var(--muted)]">
                Casos confirmados vs. reportes pendientes (RN-11)
              </p>
            </div>

            {seleccionada && (
              <div className="border-b border-[var(--line)] bg-[var(--primary-soft)]/50 px-6 py-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-[var(--ink)]">
                    {seleccionada.nombre}
                  </span>
                  <ChipNivel nivel={seleccionada.riesgo} compact />
                </div>
                <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
                  <div className="rounded-xl bg-[var(--surface)] px-2 py-2 border border-[var(--line)]">
                    <span className="block text-[11px] uppercase tracking-[0.5px] text-[var(--muted)]">
                      Reportados
                    </span>
                    <strong className="text-base font-bold text-[var(--ink)] tabular-nums">
                      {seleccionada.reportados}
                    </strong>
                  </div>
                  <div className="rounded-xl bg-[var(--surface)] px-2 py-2 border border-[var(--line)]">
                    <span className="block text-[11px] uppercase tracking-[0.5px] text-[var(--muted)]">
                      Confirmados
                    </span>
                    <strong className="text-base font-bold text-[var(--danger)] tabular-nums">
                      {seleccionada.confirmados}
                    </strong>
                  </div>
                  <div className="rounded-xl bg-[var(--surface)] px-2 py-2 border border-[var(--line)]">
                    <span className="block text-[11px] uppercase tracking-[0.5px] text-[var(--muted)]">
                      Pendientes
                    </span>
                    <strong className="text-base font-bold text-[var(--warn)] tabular-nums">
                      {seleccionada.pendientes}
                    </strong>
                  </div>
                </div>
              </div>
            )}

            <div className="flex-1 overflow-y-auto divide-y divide-[var(--line)] max-h-[340px]">
              {veredas.length === 0 ? (
                <p className="p-6 text-center text-[14px] text-[var(--muted)]">
                  No hay veredas que coincidan con el filtro seleccionado.
                </p>
              ) : (
                veredas.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setSelectedId(v.id)}
                    className={`w-full px-6 py-3.5 text-left transition-colors cursor-pointer ${
                      v.id === selectedId
                        ? 'bg-[var(--primary-soft)]/50'
                        : 'hover:bg-[var(--bg)]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-[var(--ink)]">
                        {v.nombre}
                      </span>
                      <ChipNivel nivel={v.riesgo} compact />
                    </div>
                    <div className="mt-1 flex items-center justify-between text-xs text-[var(--muted)] tabular-nums">
                      <span>
                        Confirmados:{' '}
                        <strong className="text-[var(--ink)]">
                          {v.confirmados}
                        </strong>{' '}
                        · Pendientes:{' '}
                        <strong className="text-[var(--ink)]">
                          {v.pendientes}
                        </strong>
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
