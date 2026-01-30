
import React from 'react';

interface MetricCardProps {
  label: string;
  value: number;
  unit: string;
  color: string;
  sublabel?: string;
}

const MetricCard: React.FC<MetricCardProps> = ({ label, value, unit, color, sublabel }) => {
  return (
    <div className="glass-card p-4 rounded-xl flex flex-col justify-between transition-all hover:scale-105 duration-300">
      <div className="flex justify-between items-start">
        <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{label}</span>
        <div className={`w-2 h-2 rounded-full ${color} shadow-[0_0_10px_rgba(0,0,0,0.5)]`}></div>
      </div>
      <div className="mt-2 flex items-baseline">
        <span className="text-3xl font-bold text-white mono">{value.toFixed(1)}</span>
        <span className="ml-1 text-sm text-slate-500 font-medium">{unit}</span>
      </div>
      {sublabel && <p className="text-[10px] text-slate-500 mt-1 uppercase tracking-tighter">{sublabel}</p>}
      <div className="w-full bg-slate-800 h-1 mt-4 rounded-full overflow-hidden">
        <div 
          className={`h-full ${color.replace('bg-', 'bg-')} transition-all duration-1000`} 
          style={{ width: `${Math.min(100, value)}%` }}
        ></div>
      </div>
    </div>
  );
};

export default MetricCard;
