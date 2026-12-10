import { useCallback, useState } from 'react';
import { formatApiError } from '../api/client';
import { reportesApi } from '../api/recursos';
import type { EstadoReporte, ReporteCaso } from '../types/api';

export interface ReportesState {
  items: ReporteCaso[];
  conteos: {
    todos: number;
    pendiente: number;
    confirmado: number;
    descartado: number;
  };
  nextCursor: string | null;
}

export function applyOptimisticDecision(
  state: ReportesState,
  id: string,
  nuevoEstado: Extract<EstadoReporte, 'confirmado' | 'descartado'>,
  comentario: string,
  revisorNombre: string,
): ReportesState {
  const target = state.items.find((r) => r.id === id);
  if (!target) return state;

  const estadoPrevio = target.estado;
  const nextConteos = { ...state.conteos };
  if (estadoPrevio !== nuevoEstado) {
    nextConteos[estadoPrevio] = Math.max(0, nextConteos[estadoPrevio] - 1);
    nextConteos[nuevoEstado] = nextConteos[nuevoEstado] + 1;
  }

  return {
    ...state,
    conteos: nextConteos,
    items: state.items.map((item) =>
      item.id === id
        ? {
            ...item,
            estado: nuevoEstado,
            comentario_tecnico: comentario || item.comentario_tecnico,
            revisado_por: revisorNombre,
            revisado_en: new Date().toISOString(),
          }
        : item,
    ),
  };
}

export async function ejecutarDecisionConReversion(
  state: ReportesState,
  setState: (next: ReportesState) => void,
  params: {
    id: string;
    estado: Extract<EstadoReporte, 'confirmado' | 'descartado'>;
    comentario: string;
    revisorNombre: string;
  },
  decidirFn: typeof reportesApi.decidir = reportesApi.decidir,
): Promise<{ ok: true; updated: ReporteCaso } | { ok: false; error: ReturnType<typeof formatApiError> }> {
  const snapshot = state;
  const optimista = applyOptimisticDecision(
    state,
    params.id,
    params.estado,
    params.comentario,
    params.revisorNombre,
  );
  setState(optimista);

  try {
    const updated = await decidirFn(params.id, {
      estado: params.estado,
      comentario: params.comentario,
    });
    setState({
      ...optimista,
      items: optimista.items.map((item) =>
        item.id === params.id ? updated : item,
      ),
    });
    return { ok: true, updated };
  } catch (err) {
    // Reversión exacta ante fallo de red o validación
    setState(snapshot);
    return { ok: false, error: formatApiError(err) };
  }
}

export function useReportesStore() {
  const [state, setState] = useState<ReportesState>({
    items: [],
    conteos: { todos: 0, pendiente: 0, confirmado: 0, descartado: 0 },
    nextCursor: null,
  });
  const [loading, setLoading] = useState(false);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const cargar = useCallback(
    async (filtros: { estado: string; q: string; append?: boolean }) => {
      setLoading(true);
      setError(null);
      try {
        const res = await reportesApi.listar({
          estado: filtros.estado,
          q: filtros.q,
          cursor: filtros.append ? state.nextCursor : null,
          limit: 20,
        });
        setState((prev) => ({
          items: filtros.append ? [...prev.items, ...res.items] : res.items,
          conteos: res.conteos,
          nextCursor: res.next_cursor,
        }));
      } catch (err) {
        const apiErr = formatApiError(err);
        setError(`[${apiErr.codigo}] ${apiErr.mensaje}`);
      } finally {
        setLoading(false);
      }
    },
    [state.nextCursor],
  );

  const decidir = useCallback(
    async (params: {
      id: string;
      estado: Extract<EstadoReporte, 'confirmado' | 'descartado'>;
      comentario: string;
      revisorNombre: string;
    }) => {
      setSavingId(params.id);
      const res = await ejecutarDecisionConReversion(state, setState, params);
      setSavingId(null);
      return res;
    },
    [state],
  );

  return {
    ...state,
    loading,
    savingId,
    error,
    cargar,
    decidir,
  };
}
