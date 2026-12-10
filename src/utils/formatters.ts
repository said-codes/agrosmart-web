import type { UmbralEnfermedad } from '../types/api';

const fechaCortaFmt = new Intl.DateTimeFormat('es-CO', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
});

const fechaHoraFmt = new Intl.DateTimeFormat('es-CO', {
  day: '2-digit',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
});

const horaFmt = new Intl.DateTimeFormat('es-CO', {
  hour: '2-digit',
  minute: '2-digit',
});

const numeroFmt = new Intl.NumberFormat('es-CO');

export function formatFechaCorta(iso: string | null | undefined): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return fechaCortaFmt.format(d);
}

export function formatFechaHora(iso: string | null | undefined): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return fechaHoraFmt.format(d);
}

export function formatHora(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return horaFmt.format(d);
}

export function formatNumero(val: number | null | undefined): string {
  if (val === null || val === undefined || Number.isNaN(val)) return '—';
  return numeroFmt.format(val);
}

export function formatPct(val: number): string {
  return `${Math.round(val * 100)}%`;
}

export function validarDosisForm(input: {
  producto: string;
  dosis: string;
  unidad: string;
  fuente: string;
  vigencia_desde: string;
  vigencia_hasta: string;
}): string | null {
  if (!input.producto.trim()) return 'El nombre del producto es obligatorio.';
  if (!input.dosis.trim()) return 'La dosis recomendada es obligatoria.';
  if (!input.unidad.trim()) return 'La unidad de medida es obligatoria.';
  if (!input.fuente.trim()) {
    return 'La fuente técnica (ICA, Fedecacao o AGROSAVIA) es obligatoria.';
  }
  if (!input.vigencia_desde || !input.vigencia_hasta) {
    return 'Debes especificar el rango de fechas de vigencia.';
  }
  if (input.vigencia_hasta < input.vigencia_desde) {
    return 'La fecha "Hasta" debe ser mayor o igual que la fecha "Desde".';
  }
  return null;
}

export function validarUmbralesForm(umbrales: UmbralEnfermedad[]): string | null {
  for (const u of umbrales) {
    if (u.humedad_min_pct < 40 || u.humedad_min_pct > 100) {
      return `En ${u.enfermedad}, la humedad mínima debe estar entre 40% y 100%.`;
    }
    if (u.lluvia_48h_mm < 0 || u.lluvia_48h_mm > 300) {
      return `En ${u.enfermedad}, la lluvia acumulada en 48 h debe estar entre 0 y 300 mm.`;
    }
    if (u.temp_min_c < 10 || u.temp_max_c > 45) {
      return `En ${u.enfermedad}, las temperaturas deben mantenerse entre 10 °C y 45 °C.`;
    }
    if (u.temp_min_c >= u.temp_max_c) {
      return `En ${u.enfermedad}, la temperatura mínima (${u.temp_min_c} °C) debe ser menor que la máxima (${u.temp_max_c} °C).`;
    }
  }
  return null;
}
