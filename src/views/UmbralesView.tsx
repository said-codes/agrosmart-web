import { AlertTriangle, RotateCcw, Save } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { formatApiError } from '../api/client';
import { umbralesApi } from '../api/recursos';
import { AppButton } from '../components/AppButton';
import { AppChip } from '../components/AppChip';
import { INPUT_BASE_CLASS } from '../components/CampoFormulario';
import { useToast } from '../stores/ToastContext';
import type { UmbralEnfermedad } from '../types/api';
import { formatFechaHora, validarUmbralesForm } from '../utils/formatters';

export function UmbralesView() {
  const { notifySuccess, notifyApiError } = useToast();
  const [umbrales, setUmbrales] = useState<UmbralEnfermedad[]>([]);
  const [conteo, setConteo] = useState({ medio: 0, alto: 0 });
  const [aviso, setAviso] = useState(
    'Valores de ejemplo, por validar con el agrónomo',
  );
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  const cargar = useCallback(async () => {
    setLoading(true);
    try {
      const res = await umbralesApi.obtener();
      setUmbrales(res.umbrales);
      setConteo(res.conteo_riesgo_30d);
      setAviso(res.aviso);
    } catch (err) {
      notifyApiError(formatApiError(err));
    } finally {
      setLoading(false);
    }
  }, [notifyApiError]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const updateField = (
    id: string,
    field:
      | 'humedad_min_pct'
      | 'lluvia_48h_mm'
      | 'temp_min_c'
      | 'temp_max_c',
    value: number,
  ) => {
    setValidationError(null);
    setUmbrales((prev) =>
      prev.map((u) => (u.id === id ? { ...u, [field]: value } : u)),
    );
  };

  const handleGuardar = async () => {
    const err = validarUmbralesForm(umbrales);
    if (err) {
      setValidationError(err);
      return;
    }
    setSaving(true);
    setValidationError(null);
    try {
      const res = await umbralesApi.guardar(umbrales);
      setUmbrales(res.umbrales);
      setConteo(res.conteo_riesgo_30d);
      notifySuccess(
        'Umbrales actualizados',
        'El nivel de riesgo en tablero, mapa y clima fue recalculado automáticamente.',
      );
    } catch (apiErr) {
      const formatted = formatApiError(apiErr);
      setValidationError(`[${formatted.codigo}] ${formatted.mensaje}`);
      notifyApiError(formatted);
    } finally {
      setSaving(false);
    }
  };

  const handleRestablecer = async () => {
    setSaving(true);
    setValidationError(null);
    try {
      const res = await umbralesApi.restablecer();
      setUmbrales(res.umbrales);
      setConteo(res.conteo_riesgo_30d);
      notifySuccess(
        'Umbrales restablecidos',
        'Se restauraron los valores base de ejemplo.',
      );
    } catch (apiErr) {
      notifyApiError(formatApiError(apiErr));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Aviso obligatorio W11 */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#FDE68A] bg-[var(--color-warn-soft)] px-5 py-3.5 text-xs text-[#92400E]">
        <div className="flex items-center gap-2.5">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <p className="font-semibold">
            {aviso} · Los cambios aquí actualizan el cálculo de riesgo del
            backend sin modificar código.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <AppButton
            variant="secundario"
            size="sm"
            onClick={handleRestablecer}
            loading={saving}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Restablecer</span>
          </AppButton>
          <AppButton
            variant="primario"
            size="sm"
            onClick={handleGuardar}
            loading={saving}
          >
            <Save className="h-3.5 w-3.5" />
            <span>Guardar cambios</span>
          </AppButton>
        </div>
      </div>

      {validationError && (
        <div
          role="alert"
          className="rounded-2xl border border-[#F8C6C6] bg-[var(--color-danger-soft)] px-5 py-3.5 text-xs font-medium text-[var(--color-danger)]"
        >
          {validationError}
        </div>
      )}

      {/* Tarjeta resumen impacto en 30 días */}
      <div className="rounded-2xl border border-[var(--color-line)] bg-[var(--color-surface)] p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-semibold text-[var(--color-ink)]">
              Impacto actual en veredas (últimos 30 días)
            </h2>
            <p className="text-xs text-[var(--color-muted)]">
              Cantidad de veredas clasificadas en riesgo medio o alto con los
              umbrales guardados en el servidor.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="rounded-xl border border-[#FDE68A] bg-[var(--color-warn-soft)] px-4 py-2 text-center">
              <span className="block text-[11px] font-medium text-[#92400E]">
                Riesgo medio
              </span>
              <strong className="text-xl font-bold text-[#92400E] tabular-nums">
                {conteo.medio}
              </strong>
            </div>
            <div className="rounded-xl border border-[#F8C6C6] bg-[var(--color-danger-soft)] px-4 py-2 text-center">
              <span className="block text-[11px] font-medium text-[var(--color-danger)]">
                Riesgo alto
              </span>
              <strong className="text-xl font-bold text-[var(--color-danger)] tabular-nums">
                {conteo.alto}
              </strong>
            </div>
          </div>
        </div>
      </div>

      {/* Tarjetas por enfermedad */}
      {loading && umbrales.length === 0 ? (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="h-80 rounded-2xl bg-[#EEF2EC] animate-pulse" />
          <div className="h-80 rounded-2xl bg-[#EEF2EC] animate-pulse" />
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          {umbrales.map((u) => (
            <section
              key={u.id}
              className="rounded-2xl border border-[var(--color-line)] bg-[var(--color-surface)] p-6 space-y-5"
            >
              <div className="flex items-center justify-between border-b border-[var(--color-line)] pb-4">
                <div>
                  <h3 className="text-base font-bold text-[var(--color-ink)]">
                    {u.enfermedad}
                  </h3>
                  <p className="text-xs text-[var(--color-muted)]">
                    Actualizado: {formatFechaHora(u.actualizado_en)} ·{' '}
                    {u.actualizado_por}
                  </p>
                </div>
                <AppChip tone={u.cultivo === 'Cacao' ? 'cacao' : 'success'}>
                  {u.cultivo}
                </AppChip>
              </div>

              {/* Humedad mínima */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <label
                    htmlFor={`hum-${u.id}`}
                    className="font-semibold text-[var(--color-ink)]"
                  >
                    Humedad relativa mínima (%)
                  </label>
                  <span className="text-[var(--color-muted)]">40% – 100%</span>
                </div>
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min={40}
                    max={100}
                    value={u.humedad_min_pct}
                    onChange={(e) =>
                      updateField(
                        u.id,
                        'humedad_min_pct',
                        Number(e.target.value),
                      )
                    }
                    className="flex-1 accent-[var(--color-primary)] cursor-pointer"
                  />
                  <input
                    id={`hum-${u.id}`}
                    type="number"
                    min={40}
                    max={100}
                    value={u.humedad_min_pct}
                    onChange={(e) =>
                      updateField(
                        u.id,
                        'humedad_min_pct',
                        Number(e.target.value),
                      )
                    }
                    className={`${INPUT_BASE_CLASS} !w-24 text-right tabular-nums`}
                  />
                </div>
              </div>

              {/* Lluvia 48h */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <label
                    htmlFor={`lluvia-${u.id}`}
                    className="font-semibold text-[var(--color-ink)]"
                  >
                    Lluvia acumulada 48 h (mm)
                  </label>
                  <span className="text-[var(--color-muted)]">0 – 300 mm</span>
                </div>
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min={0}
                    max={150}
                    value={u.lluvia_48h_mm}
                    onChange={(e) =>
                      updateField(u.id, 'lluvia_48h_mm', Number(e.target.value))
                    }
                    className="flex-1 accent-[var(--color-primary)] cursor-pointer"
                  />
                  <input
                    id={`lluvia-${u.id}`}
                    type="number"
                    min={0}
                    max={300}
                    value={u.lluvia_48h_mm}
                    onChange={(e) =>
                      updateField(u.id, 'lluvia_48h_mm', Number(e.target.value))
                    }
                    className={`${INPUT_BASE_CLASS} !w-24 text-right tabular-nums`}
                  />
                </div>
              </div>

              {/* Temperatura mínima y máxima */}
              <div className="grid grid-cols-2 gap-4 pt-1">
                <div className="space-y-1.5">
                  <label
                    htmlFor={`tmin-${u.id}`}
                    className="block text-xs font-semibold text-[var(--color-ink)]"
                  >
                    Temperatura mínima (°C)
                  </label>
                  <input
                    id={`tmin-${u.id}`}
                    type="number"
                    min={10}
                    max={44}
                    value={u.temp_min_c}
                    onChange={(e) =>
                      updateField(u.id, 'temp_min_c', Number(e.target.value))
                    }
                    className={`${INPUT_BASE_CLASS} text-right tabular-nums`}
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor={`tmax-${u.id}`}
                    className="block text-xs font-semibold text-[var(--color-ink)]"
                  >
                    Temperatura máxima (°C)
                  </label>
                  <input
                    id={`tmax-${u.id}`}
                    type="number"
                    min={11}
                    max={45}
                    value={u.temp_max_c}
                    onChange={(e) =>
                      updateField(u.id, 'temp_max_c', Number(e.target.value))
                    }
                    className={`${INPUT_BASE_CLASS} text-right tabular-nums`}
                  />
                </div>
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
