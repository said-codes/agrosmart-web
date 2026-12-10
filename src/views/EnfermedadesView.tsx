import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Plus,
  Save,
  Trash2,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { formatApiError } from '../api/client';
import { enfermedadesApi } from '../api/recursos';
import { AppButton } from '../components/AppButton';
import { AppChip } from '../components/AppChip';
import { CampoFormulario, INPUT_BASE_CLASS } from '../components/CampoFormulario';
import { useToast } from '../stores/ToastContext';
import type { EnfermedadCatalogo } from '../types/api';
import { formatFechaHora } from '../utils/formatters';

export function EnfermedadesView() {
  const { notifySuccess, notifyApiError } = useToast();
  const [lista, setLista] = useState<EnfermedadCatalogo[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [nombreCientifico, setNombreCientifico] = useState('');
  const [sintomas, setSintomas] = useState('');
  const [pasos, setPasos] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);

  const cargar = useCallback(async () => {
    setLoading(true);
    try {
      const items = await enfermedadesApi.listar();
      setLista(items);
      const target =
        items.find((i) => i.id === selectedId) || items[0] || null;
      if (target) {
        setSelectedId(target.id);
        setNombreCientifico(target.nombre_cientifico);
        setSintomas(target.sintomas);
        setPasos([...target.recomendaciones_borrador]);
      }
    } catch (err) {
      notifyApiError(formatApiError(err));
    } finally {
      setLoading(false);
    }
  }, [notifyApiError, selectedId]);

  useEffect(() => {
    cargar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const activa = lista.find((i) => i.id === selectedId) || null;

  const seleccionar = (item: EnfermedadCatalogo) => {
    setSelectedId(item.id);
    setNombreCientifico(item.nombre_cientifico);
    setSintomas(item.sintomas);
    setPasos([...item.recomendaciones_borrador]);
  };

  const moverPaso = (index: number, delta: -1 | 1) => {
    const destino = index + delta;
    if (destino < 0 || destino >= pasos.length) return;
    const copia = [...pasos];
    const [elem] = copia.splice(index, 1);
    copia.splice(destino, 0, elem);
    setPasos(copia);
  };

  const actualizarPaso = (index: number, texto: string) => {
    setPasos((prev) => prev.map((p, i) => (i === index ? texto : p)));
  };

  const eliminarPaso = (index: number) => {
    setPasos((prev) => prev.filter((_, i) => i !== index));
  };

  const agregarPaso = () => {
    setPasos((prev) => [...prev, '']);
  };

  const handleGuardarBorrador = async () => {
    if (!activa) return;
    setSaving(true);
    try {
      const updated = await enfermedadesApi.guardarBorrador(activa.id, {
        nombre_cientifico: nombreCientifico,
        sintomas,
        recomendaciones_borrador: pasos,
      });
      setLista((prev) => prev.map((e) => (e.id === updated.id ? updated : e)));
      notifySuccess(
        'Borrador guardado',
        `${updated.nombre} · Sin alterar versiones publicadas`,
      );
    } catch (err) {
      notifyApiError(formatApiError(err));
    } finally {
      setSaving(false);
    }
  };

  const handlePublicar = async () => {
    if (!activa) return;
    setPublishing(true);
    try {
      const updated = await enfermedadesApi.publicarVersion(activa.id, {
        nombre_cientifico: nombreCientifico,
        sintomas,
        recomendaciones_borrador: pasos,
      });
      setLista((prev) => prev.map((e) => (e.id === updated.id ? updated : e)));
      setPasos([...updated.recomendaciones_borrador]);
      notifySuccess(
        `Versión v${updated.version_publicada} publicada`,
        `Se creó una nueva versión inmutable para ${updated.nombre}.`,
      );
    } catch (err) {
      notifyApiError(formatApiError(err));
    } finally {
      setPublishing(false);
    }
  };

  if (loading && lista.length === 0) {
    return (
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-4 h-72 rounded-2xl bg-[#EEF2EC] animate-pulse" />
        <div className="lg:col-span-8 h-96 rounded-2xl bg-[#EEF2EC] animate-pulse" />
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12 items-start">
      {/* Lista izquierda */}
      <aside className="lg:col-span-4 rounded-2xl border border-[var(--color-line)] bg-[var(--color-surface)] overflow-hidden">
        <div className="border-b border-[var(--color-line)] px-5 py-4">
          <h2 className="text-sm font-semibold text-[var(--color-ink)]">
            Catálogo fitosanitario
          </h2>
          <p className="mt-0.5 text-xs text-[var(--color-muted)]">
            Selecciona una enfermedad para editar o publicar versión
          </p>
        </div>

        <div className="divide-y divide-[var(--color-line)]">
          {lista.map((item) => {
            const isSelected = item.id === selectedId;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => seleccionar(item)}
                className={`w-full px-5 py-4 text-left transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-[var(--color-primary-soft)]/60'
                    : 'hover:bg-[var(--color-bg)]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-[var(--color-ink)]">
                    {item.nombre}
                  </span>
                  <AppChip tone={item.cultivo === 'Cacao' ? 'cacao' : 'success'}>
                    {item.cultivo}
                  </AppChip>
                </div>
                <p className="mt-1 text-xs italic text-[var(--color-muted)]">
                  {item.nombre_cientifico}
                </p>
                <p className="mt-1.5 text-[11px] font-medium text-[var(--color-primary-dark)] tabular-nums">
                  Versión publicada: v{item.version_publicada} ·{' '}
                  {item.es_ejemplo ? '[EJEMPLO – por validar]' : 'Validada'}
                </p>
              </button>
            );
          })}
        </div>
      </aside>

      {/* Editor derecho */}
      {activa && (
        <section className="lg:col-span-8 space-y-6">
          <div className="rounded-2xl border border-[var(--color-line)] bg-[var(--color-surface)] p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-line)] pb-4">
              <div>
                <h2 className="text-lg font-bold text-[var(--color-ink)]">
                  {activa.nombre} ({activa.cultivo})
                </h2>
                <p className="text-xs text-[var(--color-muted)]">
                  Publicar crea una nueva versión inmutable en el historial sin
                  modificar las anteriores.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <AppButton
                  variant="secundario"
                  onClick={handleGuardarBorrador}
                  loading={saving}
                >
                  <Save className="h-4 w-4" />
                  <span>Guardar borrador</span>
                </AppButton>
                <AppButton
                  variant="primario"
                  onClick={handlePublicar}
                  loading={publishing}
                >
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Publicar versión v{activa.version_publicada + 1}</span>
                </AppButton>
              </div>
            </div>

            <CampoFormulario
              label="Nombre científico"
              htmlFor="enf-cientifico"
              required
            >
              <input
                id="enf-cientifico"
                value={nombreCientifico}
                onChange={(e) => setNombreCientifico(e.target.value)}
                className={`${INPUT_BASE_CLASS} italic`}
              />
            </CampoFormulario>

            <CampoFormulario label="Síntomas clave en campo" htmlFor="enf-sintomas" required>
              <textarea
                id="enf-sintomas"
                rows={3}
                value={sintomas}
                onChange={(e) => setSintomas(e.target.value)}
                className={INPUT_BASE_CLASS}
              />
            </CampoFormulario>

            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[var(--color-ink)]">
                  Pasos de recomendación ordenables ({pasos.length})
                </span>
                <AppButton variant="secundario" size="sm" onClick={agregarPaso}>
                  <Plus className="h-3.5 w-3.5" />
                  <span>Agregar paso</span>
                </AppButton>
              </div>

              <div className="space-y-2">
                {pasos.map((paso, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-2 rounded-xl border border-[var(--color-line)] bg-[#F9FBF8] p-3"
                  >
                    <span className="mt-2 flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[var(--color-primary-soft)] text-xs font-bold text-[var(--color-primary-dark)] tabular-nums">
                      {idx + 1}
                    </span>
                    <textarea
                      rows={2}
                      value={paso}
                      onChange={(e) => actualizarPaso(idx, e.target.value)}
                      className={INPUT_BASE_CLASS}
                      placeholder="Describe la acción recomendada para el productor..."
                    />
                    <div className="flex flex-col gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => moverPaso(idx, -1)}
                        disabled={idx === 0}
                        aria-label="Subir paso"
                        className="rounded border border-[var(--color-line)] bg-[var(--color-surface)] p-1 text-[var(--color-muted)] hover:text-[var(--color-ink)] disabled:opacity-40 cursor-pointer"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moverPaso(idx, 1)}
                        disabled={idx === pasos.length - 1}
                        aria-label="Bajar paso"
                        className="rounded border border-[var(--color-line)] bg-[var(--color-surface)] p-1 text-[var(--color-muted)] hover:text-[var(--color-ink)] disabled:opacity-40 cursor-pointer"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => eliminarPaso(idx)}
                        disabled={pasos.length <= 1}
                        aria-label="Eliminar paso"
                        className="rounded border border-[var(--color-line)] bg-[var(--color-surface)] p-1 text-[var(--color-danger)] hover:bg-[var(--color-danger-soft)] disabled:opacity-40 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Historial inmutable de versiones */}
          <div className="rounded-2xl border border-[var(--color-line)] bg-[var(--color-surface)] p-6">
            <h3 className="text-sm font-semibold text-[var(--color-ink)]">
              Historial de versiones publicadas
            </h3>
            <p className="mt-0.5 text-xs text-[var(--color-muted)]">
              Versiones consumidas históricamente por la app móvil.
            </p>

            <div className="mt-4 space-y-3">
              {[...activa.versiones].reverse().map((v) => (
                <div
                  key={v.version}
                  className="rounded-xl border border-[var(--color-line)] bg-[#F9FBF8] p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <AppChip
                        tone={
                          v.version === activa.version_publicada
                            ? 'success'
                            : 'neutral'
                        }
                      >
                        v{v.version}
                        {v.version === activa.version_publicada
                          ? ' · Activa'
                          : ''}
                      </AppChip>
                      <span className="text-xs font-medium text-[var(--color-ink)]">
                        {v.publicada_por}
                      </span>
                    </div>
                    <span className="text-xs text-[var(--color-muted)] tabular-nums">
                      {formatFechaHora(v.publicada_en)}
                    </span>
                  </div>
                  <ol className="mt-2.5 list-decimal pl-5 space-y-1 text-xs text-[var(--color-ink)]">
                    {v.pasos.map((p, i) => (
                      <li key={i}>{p}</li>
                    ))}
                  </ol>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
