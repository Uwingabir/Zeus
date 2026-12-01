'use client';

import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { Project } from '@/types';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

interface PortfolioChartProps {
  projects: Project[];
}

function parseBudget(budget: string): number {
  const numeric = Number((budget || '').replace(/[^0-9.]/g, ''));
  return isNaN(numeric) ? 0 : Math.round(numeric / 1000);
}

export const PortfolioChart: React.FC<PortfolioChartProps> = ({ projects }) => {
  if (projects.length === 0) {
    return (
      <div className="h-64 w-full flex flex-col items-center justify-center text-center border border-dashed border-slate-800 rounded-2xl bg-slate-950/40 p-4">
        <p className="text-xs font-semibold text-slate-400">No project data yet</p>
        <p className="text-[11px] text-slate-500 mt-1">
          Add projects in the Projects section to visualize delivery progress and budgets here.
        </p>
      </div>
    );
  }

  const labels = projects.map((p) => (p.name.length > 18 ? p.name.slice(0, 18) + '…' : p.name));
  const budgetData = projects.map((p) => parseBudget(p.budget));
  const completionData = projects.map((p) => p.completion || 0);

  const data = {
    labels,
    datasets: [
      {
        label: 'Budget ($K)',
        data: budgetData,
        borderColor: '#6366f1',
        backgroundColor: 'rgba(99, 102, 241, 0.1)',
        borderWidth: 2.5,
        fill: true,
        tension: 0.35,
        pointBackgroundColor: '#6366f1',
        pointRadius: 4,
        pointHoverRadius: 6,
      },
      {
        label: 'Completion (%)',
        data: completionData,
        borderColor: '#10b981',
        backgroundColor: 'rgba(16, 185, 129, 0.05)',
        borderWidth: 2,
        fill: true,
        tension: 0.35,
        pointBackgroundColor: '#10b981',
        pointRadius: 3,
        pointHoverRadius: 5,
      },
    ],
  };

  const options: any = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: {
          color: '#94a3b8',
          font: { size: 11 },
          boxWidth: 12,
          usePointStyle: true,
        },
      },
      tooltip: {
        backgroundColor: 'rgba(15, 23, 42, 0.95)',
        titleColor: '#fff',
        bodyColor: '#cbd5e1',
        borderColor: 'rgba(255, 255, 255, 0.1)',
        borderWidth: 1,
        padding: 10,
      },
    },
    scales: {
      x: {
        grid: { color: 'rgba(255, 255, 255, 0.04)' },
        ticks: { color: '#64748b', font: { size: 10 } },
      },
      y: {
        beginAtZero: true,
        grid: { color: 'rgba(255, 255, 255, 0.04)' },
        ticks: { color: '#64748b', font: { size: 10 } },
      },
    },
  };

  return (
    <div className="h-64 w-full">
      <Line data={data} options={options} />
    </div>
  );
};
