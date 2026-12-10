import {
  CategoryScale,
  Chart,
  Filler,
  Legend,
  LinearScale,
  LineController,
  LineElement,
  PointElement,
  Tooltip,
  type ChartConfiguration,
} from 'chart.js';
import { useEffect, useRef } from 'react';

Chart.register(
  LineController,
  LineElement,
  PointElement,
  LinearScale,
  CategoryScale,
  Tooltip,
  Legend,
  Filler,
);

export interface SerieLinea {
  label: string;
  data: number[];
  color: string;
  yAxisID?: 'y' | 'y1';
  fill?: boolean;
}

interface GraficoLineasProps {
  labels: string[];
  series: SerieLinea[];
  height?: number;
  dualAxis?: boolean;
  yLabel?: string;
  y1Label?: string;
}

export function GraficoLineas({
  labels,
  series,
  height = 260,
  dualAxis = false,
  yLabel,
  y1Label,
}: GraficoLineasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const chartRef = useRef<Chart | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    if (chartRef.current) {
      chartRef.current.destroy();
    }

    const config: ChartConfiguration<'line'> = {
      type: 'line',
      data: {
        labels,
        datasets: series.map((s) => ({
          label: s.label,
          data: s.data,
          borderColor: s.color,
          backgroundColor: s.fill ? `${s.color}20` : 'transparent',
          borderWidth: 2,
          pointRadius: 3,
          pointHoverRadius: 5,
          tension: 0.3,
          fill: Boolean(s.fill),
          yAxisID: s.yAxisID || 'y',
        })),
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: {
            position: 'top',
            align: 'end',
            labels: {
              boxWidth: 10,
              usePointStyle: true,
              color: '#4B5563',
              font: { family: 'Inter, sans-serif', size: 12 },
            },
          },
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: '#6B7280', font: { size: 11 } },
          },
          y: {
            position: 'left',
            title: yLabel
              ? { display: true, text: yLabel, color: '#6B7280', font: { size: 11 } }
              : undefined,
            grid: { color: '#EEF2EC' },
            ticks: { color: '#6B7280', font: { size: 11 } },
          },
          ...(dualAxis
            ? {
                y1: {
                  position: 'right',
                  title: y1Label
                    ? {
                        display: true,
                        text: y1Label,
                        color: '#6B7280',
                        font: { size: 11 },
                      }
                    : undefined,
                  grid: { drawOnChartArea: false },
                  ticks: { color: '#6B7280', font: { size: 11 } },
                },
              }
            : {}),
        },
      },
    };

    chartRef.current = new Chart(canvas, config);
    return () => {
      chartRef.current?.destroy();
      chartRef.current = null;
    };
  }, [labels, series, dualAxis, yLabel, y1Label]);

  return (
    <div style={{ height }} className="relative w-full">
      <canvas ref={canvasRef} />
    </div>
  );
}
