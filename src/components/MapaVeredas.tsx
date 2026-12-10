import L from 'leaflet';
import { useEffect, useRef } from 'react';
import type { NivelRiesgo, VeredaMapa } from '../types/api';

interface MapaVeredasProps {
  veredas: VeredaMapa[];
  modoColor: 'riesgo' | 'casos';
  selectedId: string | null;
  onSelectVereda: (v: VeredaMapa) => void;
}

const RIESGO_COLORS: Record<NivelRiesgo, string> = {
  alto: '#C62828',
  medio: '#F59E0B',
  bajo: '#2E7D32',
};

function colorPorCasos(confirmados: number): string {
  if (confirmados >= 3) return '#C62828';
  if (confirmados >= 1) return '#F59E0B';
  return '#2E7D32';
}

export function MapaVeredas({
  veredas,
  modoColor,
  selectedId,
  onSelectVereda,
}: MapaVeredasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || mapRef.current) return;

    const map = L.map(el, {
      center: [9.202, -73.525],
      zoom: 12,
      zoomControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 18,
    }).addTo(map);

    const group = L.layerGroup().addTo(map);
    mapRef.current = map;
    layerGroupRef.current = group;

    return () => {
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
    };
  }, []);

  useEffect(() => {
    const group = layerGroupRef.current;
    const map = mapRef.current;
    if (!group || !map) return;

    group.clearLayers();

    veredas.forEach((v) => {
      const fillColor =
        modoColor === 'riesgo'
          ? RIESGO_COLORS[v.riesgo]
          : colorPorCasos(v.confirmados);
      const isSelected = v.id === selectedId;

      const poly = L.polygon(v.poligono, {
        color: isSelected ? '#14261B' : fillColor,
        weight: isSelected ? 3 : 1.5,
        fillColor,
        fillOpacity: isSelected ? 0.52 : 0.34,
      });

      poly.on('click', () => onSelectVereda(v));

      const marker = L.circleMarker([v.lat, v.lng], {
        radius: Math.max(7, Math.min(16, 6 + v.reportados * 2)),
        color: '#FFFFFF',
        weight: 2,
        fillColor,
        fillOpacity: 0.92,
      });

      marker.bindTooltip(
        `<div style="font-family: Inter, sans-serif; font-size: 12px;">
          <strong>${v.nombre}</strong><br/>
          Confirmados: <b>${v.confirmados}</b> · Pendientes: <b>${v.pendientes}</b><br/>
          Reportados totales: ${v.reportados}
        </div>`,
        { direction: 'top' },
      );

      marker.on('click', () => onSelectVereda(v));

      poly.addTo(group);
      marker.addTo(group);
    });
  }, [veredas, modoColor, selectedId, onSelectVereda]);

  return (
    <div className="relative h-[480px] w-full overflow-hidden rounded-2xl border border-[var(--color-line)] bg-[#E8EFE5]">
      <div ref={containerRef} className="h-full w-full" />

      {/* Leyenda */}
      <div className="pointer-events-auto absolute bottom-4 left-4 z-[400] rounded-xl border border-[var(--color-line)] bg-[var(--color-surface)]/95 px-3.5 py-2.5 text-xs shadow-sm backdrop-blur-xs">
        <p className="font-semibold text-[var(--color-ink)]">
          {modoColor === 'riesgo'
            ? 'Nivel de riesgo climático'
            : 'Casos confirmados (30 días)'}
        </p>
        <div className="mt-1.5 flex flex-wrap items-center gap-3 text-[11px] text-[var(--color-muted)]">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-[#2E7D32]" />
            {modoColor === 'riesgo' ? 'Bajo' : '0 confirmados'}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-[#F59E0B]" />
            {modoColor === 'riesgo' ? 'Medio' : '1–2 confirmados'}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-[#C62828]" />
            {modoColor === 'riesgo' ? 'Alto' : '3+ confirmados'}
          </span>
        </div>
      </div>
    </div>
  );
}
