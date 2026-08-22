import React, { useState } from 'react';
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ReferenceLine,
  CartesianGrid 
} from 'recharts';
import { useDisaster } from '../../context/DisasterContext';
import { Activity, Layers } from 'lucide-react';

export const TelemetryGraph: React.FC = () => {
  const { telemetryHistory, soundFX } = useDisaster();

  // Metric line visibility toggles
  const [visibleMetrics, setVisibleMetrics] = useState({
    rainfall: true,
    vibration: true,
    saturation: true,
    tilt: false
  });

  const toggleMetric = (key: keyof typeof visibleMetrics) => {
    soundFX.playBlip(1000, 'sine');
    setVisibleMetrics(prev => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800/80 select-none">
      {/* Chart Header */}
      <div className="flex items-center justify-between mb-2 pb-2 border-b border-slate-800/80">
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-emerald-400" />
          <span className="text-xs font-bold font-mono-tactical text-slate-200">
            REAL-TIME TELEMETRY STREAM
          </span>
        </div>

        {/* Metric Visibility Toggle Buttons */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => toggleMetric('rainfall')}
            className={`px-2 py-0.5 rounded text-[10px] font-mono-tactical transition-all ${
              visibleMetrics.rainfall
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                : 'text-slate-500 bg-slate-900 border border-slate-800'
            }`}
          >
            Rain
          </button>
          <button
            onClick={() => toggleMetric('vibration')}
            className={`px-2 py-0.5 rounded text-[10px] font-mono-tactical transition-all ${
              visibleMetrics.vibration
                ? 'bg-red-500/20 text-red-300 border border-red-500/40'
                : 'text-slate-500 bg-slate-900 border border-slate-800'
            }`}
          >
            Seismic
          </button>
          <button
            onClick={() => toggleMetric('saturation')}
            className={`px-2 py-0.5 rounded text-[10px] font-mono-tactical transition-all ${
              visibleMetrics.saturation
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                : 'text-slate-500 bg-slate-900 border border-slate-800'
            }`}
          >
            Moisture
          </button>
          <button
            onClick={() => toggleMetric('tilt')}
            className={`px-2 py-0.5 rounded text-[10px] font-mono-tactical transition-all ${
              visibleMetrics.tilt
                ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40'
                : 'text-slate-500 bg-slate-900 border border-slate-800'
            }`}
          >
            Tilt
          </button>
        </div>
      </div>

      {/* Chart Canvas */}
      <div className="h-36 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={telemetryHistory} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(51,65,85,0.3)" />
            <XAxis
              dataKey="time"
              stroke="#64748B"
              fontSize={9}
              tickLine={false}
              interval="preserveStartEnd"
            />
            <YAxis
              stroke="#64748B"
              fontSize={9}
              tickLine={false}
              domain={[0, 'auto']}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: 'rgba(15, 23, 42, 0.92)',
                border: '1px solid rgba(51, 65, 85, 0.8)',
                borderRadius: '8px',
                fontSize: '11px',
                fontFamily: 'monospace',
                boxShadow: '0 4px 20px rgba(0,0,0,0.5)'
              }}
            />

            {/* Threshold Warning Reference Line */}
            <ReferenceLine y={80} stroke="#EF4444" strokeDasharray="3 3" label={{ value: 'CRIT', fill: '#EF4444', fontSize: 8 }} />

            {visibleMetrics.rainfall && (
              <Line
                type="monotone"
                dataKey="rainfall"
                name="Rain (mm/h)"
                stroke="#06B6D4"
                strokeWidth={2}
                dot={false}
                isAnimationActive={false}
              />
            )}

            {visibleMetrics.vibration && (
              <Line
                type="monotone"
                dataKey="vibration"
                name="Seismic (R)"
                stroke="#EF4444"
                strokeWidth={2}
                dot={false}
                isAnimationActive={false}
              />
            )}

            {visibleMetrics.saturation && (
              <Line
                type="monotone"
                dataKey="saturation"
                name="Moisture (%)"
                stroke="#10B981"
                strokeWidth={1.8}
                dot={false}
                isAnimationActive={false}
              />
            )}

            {visibleMetrics.tilt && (
              <Line
                type="monotone"
                dataKey="tilt"
                name="Tilt (°)"
                stroke="#A855F7"
                strokeWidth={1.8}
                dot={false}
                isAnimationActive={false}
              />
            )}
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="flex items-center justify-between text-[10px] text-slate-500 font-mono-tactical mt-1 px-1">
        <span className="flex items-center gap-1">
          <Layers className="w-3 h-3 text-cyan-400" /> Ingestion: 66.7 Hz Telemetry Push
        </span>
        <span className="text-emerald-400 font-semibold">Mesh Buffer: Synchronized</span>
      </div>
    </div>
  );
};
