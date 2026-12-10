import {
  CheckCircle2,
  Clock,
  Download,
  Image as ImageIcon,
  ShieldCheck,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { formatApiError } from '../api/client';
import { datasetApi } from '../api/recursos';
import { AppButton } from '../components/AppButton';
import { AppChip } from '../components/AppChip';
import { KpiCard } from '../components/KpiCard';
import { useToast } from '../stores/ToastContext';
import type { DatasetItem, EtiquetaDataset } from '../types/api';
import { formatFechaHora, formatNumero, formatPct } from '../utils/formatters';

type TabDataset = 'pendiente' | 'etiquetada' | 'todas';

export function DatasetView() {
  const { notifySuccess, notifyApiError } = useToast();
  const [tab, setTab] = useState<TabDataset>('pendiente');
  const [items, setItems] = useState<DatasetItem[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [kpis, setKpis] = useState({
    recibidas: 0,
    etiquetadas: 0,
    pendientes: 0,
    autorizadas: 0,
  });
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);

  const cargar = useCallback(
    async (append = false) => {
      setLoading(true);
      try {
        const res = await datasetApi.listar({
          estado: tab,
          cursor: append ? nextCursor : null,
          limit: 12,
        });
        setItems((prev) => (append ? [...prev, ...res.items] : res.items));
        setNextCursor(res.next_cursor);
        setKpis(res.kpis);
      } catch (err) {
        notifyApiError(formatApiError(err));
      } finally {
        setLoading(false);
      }
    },
    [tab, nextCursor, notifyApiError],
  );

  useEffect(() => {
    cargar(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab]);

  const handleEtiquetar = async (id: string, etiqueta: EtiquetaDataset) => {
    setSavingId(id);
    try {
      await datasetApi.etiquetar(id, etiqueta);
      notifySuccess(`Imagen ${id} etiquetada`, `Etiqueta real: ${etiqueta}`);
      await cargar(false);
    } catch (err) {
      notifyApiError(formatApiError(err));
    } finally {
      setSavingId(null);
    }
  };

  const handleExportar = async () => {
    setExporting(true);
    try {
      const bundle = await datasetApi.exportar();
      const blob = new Blob([JSON.stringify(bundle, null, 2)], {
        type: 'application/json',
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `agrosmart-dataset-autorizado-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      notifySuccess(
        'Dataset exportado',
        `${bundle.total_registros} imágenes autorizadas y etiquetadas.`,
      );
    } catch (err) {
      notifyApiError(formatApiError(err));
    } finally {
      setExporting(false);
    }
  };

  const etiquetas: EtiquetaDataset[] = [
    'Sana',
    'Moniliasis',
    'Sigatoka negra',
  ];

  return (
    <div className="space-y-6">
      {/* 4 KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          loading={loading && items.length === 0}
          titulo="Capturas recibidas"
          valor={formatNumero(kpis.recibidas)}
          subtitulo="desde la app móvil"
          icono={<ImageIcon className="h-4 w-4" />}
        />
        <KpiCard
          loading={loading && items.length === 0}
          titulo="Etiquetadas"
          valor={formatNumero(kpis.etiquetadas)}
          subtitulo="validadas por técnico"
          icono={<CheckCircle2 className="h-4 w-4" />}
        />
        <KpiCard
          loading={loading && items.length === 0}
          titulo="Pendientes"
          valor={formatNumero(kpis.pendientes)}
          subtitulo="autorizadas por etiquetar"
          icono={<Clock className="h-4 w-4" />}
        />
        <KpiCard
          loading={loading && items.length === 0}
          titulo="Autorizadas"
          valor={formatNumero(kpis.autorizadas)}
          subtitulo="con consentimiento explícito"
          icono={<ShieldCheck className="h-4 w-4" />}
        />
      </div>

      {/* Pestañas y Exportar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--color-line)] bg-[var(--color-surface)] p-4">
        <div className="flex items-center gap-1.5 rounded-xl bg-[var(--color-bg)] p-1">
          {(
            [
              { key: 'pendiente', label: 'Pendientes' },
              { key: 'etiquetada', label: 'Etiquetadas' },
              { key: 'todas', label: 'Todas (autorizadas)' },
            ] as const
          ).map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                tab === t.key
                  ? 'bg-[var(--color-surface)] text-[var(--color-ink)] shadow-xs'
                  : 'text-[var(--color-muted)] hover:text-[var(--color-ink)]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <AppButton
          variant="primario"
          onClick={handleExportar}
          loading={exporting}
        >
          <Download className="h-4 w-4" />
          <span>Exportar etiquetadas</span>
        </AppButton>
      </div>

      {/* Cuadrícula de 4 columnas */}
      {loading && items.length === 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-72 rounded-2xl bg-[#EEF2EC] animate-pulse"
            />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-[var(--color-line)] bg-[var(--color-surface)] p-12 text-center">
          <p className="text-sm font-semibold text-[var(--color-ink)]">
            No hay imágenes en esta pestaña
          </p>
          <p className="mt-1 text-xs text-[var(--color-muted)]">
            Solo se muestran capturas cuya autorización de entrenamiento fue
            aprobada por el productor.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item) => (
            <article
              key={item.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-[var(--color-line)] bg-[var(--color-surface)]"
            >
              <div className="relative h-44 w-full bg-[#EDF1EB]">
                <img
                  src={item.foto_url}
                  alt={`Captura ${item.id} de ${item.cultivo}`}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="flex flex-1 flex-col justify-between p-4 space-y-3">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[var(--color-ink)] tabular-nums">
                      {item.id}
                    </span>
                    <AppChip tone={item.cultivo === 'Cacao' ? 'cacao' : 'success'}>
                      {item.cultivo}
                    </AppChip>
                  </div>
                  <p className="mt-1 text-xs text-[var(--color-muted)]">
                    {item.vereda_nombre} · Modelo:{' '}
                    <strong className="text-[var(--color-ink)]">
                      {item.resultado_modelo}
                    </strong>{' '}
                    ({formatPct(item.confianza)})
                  </p>

                  {item.etiqueta_real && (
                    <p className="mt-1.5 text-[11px] text-[var(--color-primary-dark)]">
                      Etiqueta: <strong>{item.etiqueta_real}</strong> ·{' '}
                      {item.etiquetado_por} ({formatFechaHora(item.etiquetado_en)})
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-3 gap-1.5 pt-2 border-t border-[var(--color-line)]">
                  {etiquetas.map((etq) => {
                    const activa = item.etiqueta_real === etq;
                    return (
                      <button
                        key={etq}
                        type="button"
                        disabled={savingId === item.id}
                        onClick={() => handleEtiquetar(item.id, etq)}
                        className={`rounded-lg px-2 py-1.5 text-[11px] font-medium transition-colors cursor-pointer ${
                          activa
                            ? 'bg-[var(--color-primary)] text-white'
                            : 'border border-[var(--color-line)] bg-[var(--color-bg)] text-[var(--color-ink)] hover:border-[var(--color-primary)]'
                        }`}
                      >
                        {etq === 'Sigatoka negra' ? 'Sigatoka' : etq}
                      </button>
                    );
                  })}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {nextCursor && (
        <div className="flex justify-center">
          <AppButton
            variant="secundario"
            size="sm"
            loading={loading}
            onClick={() => cargar(true)}
          >
            Cargar más capturas
          </AppButton>
        </div>
      )}
    </div>
  );
}
