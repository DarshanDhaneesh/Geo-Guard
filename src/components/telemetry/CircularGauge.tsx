import React from 'react';

interface CircularGaugeProps {
  label: string;
  value: number;
  unit: string;
  min?: number;
  max?: number;
  warningThreshold?: number;
  criticalThreshold?: number;
  icon?: React.ReactNode;
}

export const CircularGauge: React.FC<CircularGaugeProps> = ({
  label,
  value,
  unit,
  min = 0,
  max = 100,
  warningThreshold = 60,
  criticalThreshold = 85,
  icon
}) => {
  const size = 110;
  const strokeWidth = 8;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  
  // Normalized 0 to 1
  const normalized = Math.min(Math.max((value - min) / (max - min), 0), 1);
  const strokeDashoffset = circumference - normalized * circumference * 0.75; // 270 degree arc

  const isCritical = value >= criticalThreshold;
  const isWarning = !isCritical && value >= warningThreshold;

  const colorClass = isCritical 
    ? 'text-red-500' 
    : isWarning 
    ? 'text-amber-400' 
    : 'text-emerald-400';

  const strokeColor = isCritical
    ? '#EF4444'
    : isWarning
    ? '#F59E0B'
    : '#10B981';

  return (
    <div className="flex flex-col items-center p-3 rounded-xl bg-slate-950/60 border border-slate-800/80 shadow-inner relative select-none">
      <div className="relative w-[110px] h-[95px] flex items-center justify-center">
        <svg
          width={size}
          height={size}
          className="transform -rotate-[135deg] overflow-visible"
        >
          {/* Background Track Arc */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="currentColor"
            strokeWidth={strokeWidth}
            fill="transparent"
            strokeDasharray={circumference}
            strokeDashoffset={circumference * 0.25}
            strokeLinecap="round"
            className="text-slate-800"
          />

          {/* Glowing Animated Value Arc */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={strokeColor}
            strokeWidth={strokeWidth}
            fill="transparent"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            className="transition-all duration-500 ease-out"
            style={{
              filter: `drop-shadow(0 0 6px ${strokeColor}88)`
            }}
          />
        </svg>

        {/* Center Digital Readout */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pt-2">
          <div className="flex items-center gap-1 mb-0.5 text-slate-400">
            {icon}
          </div>
          <div className={`text-base font-bold font-mono-tactical tracking-tight ${colorClass}`}>
            {typeof value === 'number' ? (Number.isInteger(value) ? value : value.toFixed(1)) : value}
            <span className="text-[10px] ml-0.5 text-slate-400 font-normal">{unit}</span>
          </div>
          <div className={`text-[9px] font-mono-tactical uppercase font-semibold px-1.5 py-0.2 rounded ${
            isCritical ? 'bg-red-950 text-red-300' : isWarning ? 'bg-amber-950 text-amber-300' : 'bg-emerald-950/80 text-emerald-300'
          }`}>
            {isCritical ? 'CRITICAL' : isWarning ? 'WARN' : 'NOMINAL'}
          </div>
        </div>
      </div>

      <div className="text-[10px] font-mono-tactical text-slate-300 font-semibold mt-1 text-center truncate max-w-[100px]">
        {label}
      </div>
    </div>
  );
};
