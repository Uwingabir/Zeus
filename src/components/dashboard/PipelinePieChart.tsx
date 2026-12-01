'use client';

import React from 'react';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Doughnut } from 'react-chartjs-2';
import { Project } from '@/types';

ChartJS.register(ArcElement, Tooltip, Legend);

interface PipelinePieChartProps {
  projects: Project[];
}

export const PipelinePieChart: React.FC<PipelinePieChartProps> = ({ projects }) => {
  if (projects.length === 0) {
    return (
      <div className="h-48 w-full flex flex-col items-center justify-center text-center border border-dashed border-slate-800 rounded-2xl bg-slate-950/40 p-4">
        <p className="text-xs font-semibold text-slate-400">No stages yet</p>
        <p className="text-[11px] text-slate-500 mt-1">Projects added in the system will appear here.</p>
      </div>
    );
  }

  const counts = {
    Ideation: projects.filter((p) => p.stage === 'Ideation').length,
    Planning: projects.filter((p) => p.stage === 'Planning').length,
    Development: projects.filter((p) => p.stage === 'Development').length,
    'QA & Testing': projects.filter((p) => p.stage === 'QA & Testing').length,
    'Live Production': projects.filter((p) => p.stage === 'Live Production').length,
  };

  const data = {
    labels: ['Ideation', 'Planning', 'Development', 'QA & Testing', 'Live Production'],
    datasets: [
      {
        data: [
          counts['Ideation'],
          counts['Planning'],
          counts['Development'],
          counts['QA & Testing'],
          counts['Live Production'],
        ],
        backgroundColor: ['#f59e0b', '#3b82f6', '#6366f1', '#a855f7', '#10b981'],
        borderColor: '#0B0F17',
        borderWidth: 2,
      },
    ],
  };

  const options: any = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          color: '#94a3b8',
          font: { size: 10 },
          boxWidth: 10,
          usePointStyle: true,
        },
      },
      tooltip: {
        backgroundColor: 'rgba(15, 23, 42, 0.95)',
        titleColor: '#fff',
        bodyColor: '#cbd5e1',
        borderColor: 'rgba(255, 255, 255, 0.1)',
        borderWidth: 1,
        padding: 8,
      },
    },
    cutout: '68%',
  };

  return (
    <div className="h-48 w-full flex items-center justify-center">
      <Doughnut data={data} options={options} />
    </div>
  );
};
