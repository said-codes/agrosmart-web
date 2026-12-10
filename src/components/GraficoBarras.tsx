import {
  BarController,
  BarElement,
  CategoryScale,
  Chart,
  Legend,
  LinearScale,
  Tooltip,
  type ChartConfiguration,
} from 'chart.js';
import { useEffect, useRef } from 'react';

Chart.register(
  BarController,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
);

export interface SerieBarras {
  label: string;
  data: number[];
  color?: string;
}

interface GraficoBarrasProps {
  labels: string[];
  series: SerieBarras[];
  height?: number;
  horizontal?: boolean;
}

export function GraficoBarras({
  labels,
  series,
  height = 240,
  horizontal = false,
}: GraficoBarrasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const chartRef = useRef<Chart | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    if (chartRef.current) {
      chartRef.current.destroy();
    }

    const config: ChartConfiguration<'bar'> = {
      type: 'bar',
      data: {
        labels,
        datasets: series.map((s) => ({
          label: s.label,
          data: s.data,
          backgroundColor: s.color || '#2E7D32',
          borderRadius: 6,
          barPercentage: 0.65,
          categoryPercentage: 0.72,
        })),
      },
      options: {
        indexAxis: horizontal ? 'y' : 'x',
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'top',
            align: 'end',
            labels: {
              boxWidth: 10,
              usePointStyle: true,
              color: '#6B7280',
              font: { family: 'Inter, sans-serif', size: 12 },
            },
          },
        },
        scales: {
          x: {
            border: { color: '#E3E8E0' },
            grid: { display: horizontal, color: '#E3E8E0' },
            ticks: {
              color: '#6B7280',
              font: { family: 'Inter, sans-serif', size: 12 },
              precision: 0,
            },
          },
          y: {
            beginAtZero: true,
            border: { color: '#E3E8E0' },
            grid: { display: !horizontal, color: '#E3E8E0' },
            ticks: {
              color: '#6B7280',
              font: { family: 'Inter, sans-serif', size: 12 },
              precision: 0,
            },
          },
        },
      },
    };

    chartRef.current = new Chart(canvas, config);
    return () => {
      chartRef.current?.destroy();
      chartRef.current = null;
    };
  }, [labels, series, horizontal]);

  return (
    <div style={{ height }} className="relative w-full">
      <canvas ref={canvasRef} />
    </div>
  );
}
