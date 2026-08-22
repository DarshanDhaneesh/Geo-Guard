import React, { useState } from 'react';
import { useDisaster } from '../../context/DisasterContext';
import { 
  MapPin, 
  ExternalLink, 
  CheckCircle,
  AlertTriangle,
  AlertCircle
} from 'lucide-react';

export const SensorInspector: React.FC = () => {
  const { sensors, selectedSensor, focusSensor, soundFX } = useDisaster();
  const [filterType, setFilterType] = useState<string>('all');

  const filteredSensors = sensors.filter(s => {
    if (filterType === 'all') return true;
    if (filterType === 'critical') return s.status === 'critical';
    if (filterType === 'warning') return s.status === 'warning';
    return s.type === filterType;
  });

  return (
    <div className="space-y-3 select-none">
      {/* Sensor Filter Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {['all', 'critical', 'warning', 'geotechnical', 'seismic', 'meteorological', 'thermal'].map((t) => (
          <button
            key={t}
            onClick={() => {
              soundFX.playBlip(1100, 'sine');
              setFilterType(t);
            }}
            className={`px-2 py-0.5 rounded-md text-[10px] font-mono-tactical uppercase font-semibold whitespace-nowrap transition-colors ${
              filterType === t
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/50'
                : 'bg-slate-900/60 text-slate-400 border border-slate-800 hover:text-slate-200'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Sensor List Cards */}
      <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
        {filteredSensors.map((sensor) => {
          const isSelected = selectedSensor?.id === sensor.id;
          const statusIcon = sensor.status === 'critical' ? (
            <AlertCircle className="w-3.5 h-3.5 text-red-400 animate-pulse" />
          ) : sensor.status === 'warning' ? (
            <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
          ) : (
            <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
          );

          return (
            <div
              key={sensor.id}
              onClick={() => focusSensor(sensor.id)}
              className={`p-2.5 rounded-xl border transition-all cursor-pointer ${
                isSelected
                  ? 'bg-slate-850 border-emerald-500/80 shadow-[0_0_15px_rgba(16,185,129,0.25)]'
                  : 'bg-slate-950/50 border-slate-800/80 hover:bg-slate-900 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <div className="flex items-center gap-2">
                  <div className="p-1 rounded-md bg-slate-900 border border-slate-700">
                    {statusIcon}
                  </div>
                  <div>
                    <div className="text-xs font-bold font-mono-tactical text-slate-200 flex items-center gap-1.5">
                      <span>{sensor.code}</span>
                      <span className="text-[10px] text-slate-400 font-normal truncate max-w-[120px]">
                        {sensor.name}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1 text-[10px] font-mono-tactical text-slate-400">
                  <MapPin className="w-3 h-3 text-cyan-400" />
                  <span>{sensor.elevation}m</span>
                </div>
              </div>

              <div className="grid grid-cols-4 gap-1 text-[10px] font-mono-tactical text-slate-300">
                <div className="bg-slate-900/60 p-1 rounded border border-slate-800/60">
                  <div className="text-[8px] text-slate-500">SAT</div>
                  <div className="font-semibold text-emerald-400">{sensor.saturation}%</div>
                </div>
                <div className="bg-slate-900/60 p-1 rounded border border-slate-800/60">
                  <div className="text-[8px] text-slate-500">TILT</div>
                  <div className="font-semibold text-amber-400">{sensor.tilt}°</div>
                </div>
                <div className="bg-slate-900/60 p-1 rounded border border-slate-800/60">
                  <div className="text-[8px] text-slate-500">RAIN</div>
                  <div className="font-semibold text-cyan-400">{sensor.rainfall}</div>
                </div>
                <div className="bg-slate-900/60 p-1 rounded border border-slate-800/60 flex items-center justify-center">
                  <ExternalLink className="w-3 h-3 text-slate-400" />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
