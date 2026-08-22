import React, { useState } from 'react';
import { 
  CloudRain, 
  Activity, 
  Droplet, 
  Compass, 
  Radio, 
  ShieldAlert, 
  ChevronRight,
  ChevronLeft
} from 'lucide-react';
import { useDisaster } from '../../context/DisasterContext';
import { CircularGauge } from './CircularGauge';
import { TelemetryGraph } from './TelemetryGraph';
import { SensorInspector } from './SensorInspector';

export const TelemetrySidebar: React.FC = () => {
  const { 
    rainfallRate, 
    seismicRichter, 
    soilSaturation, 
    slopeTilt,
    threatLevel,
    soundFX
  } = useDisaster();

  const [isCollapsed, setIsCollapsed] = useState(false);
  const [activeTab, setActiveTab] = useState<'gauges' | 'sensors'>('gauges');

  return (
    <div className={`relative h-full transition-all duration-300 flex flex-col z-20 select-none ${
      isCollapsed ? 'w-12' : 'w-full md:w-[380px] lg:w-[420px]'
    }`}>
      {/* Collapse/Expand Toggle Button */}
      <button
        onClick={() => {
          soundFX.playSweep(isCollapsed ? 'open' : 'close');
          setIsCollapsed(!isCollapsed);
        }}
        className="absolute -left-3 top-6 z-30 p-1 rounded-full bg-slate-900 border border-slate-700 text-slate-300 hover:text-white shadow-xl hover:scale-110 transition-transform"
        title={isCollapsed ? 'Expand Telemetry HUD' : 'Collapse Telemetry HUD'}
      >
        {isCollapsed ? <ChevronLeft className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
      </button>

      {/* Main Glassmorphism Telemetry Container */}
      <div className={`h-full tactical-glass border-l border-slate-800/80 p-4 flex flex-col gap-3 overflow-y-auto ${
        isCollapsed ? 'hidden' : 'flex'
      }`}>
        {/* Telemetry Header */}
        <div className="flex items-center justify-between pb-2 border-b border-slate-800/80">
          <div className="flex items-center gap-2">
            <Radio className="w-4 h-4 text-cyan-400 animate-pulse" />
            <span className="text-xs font-bold font-orbitron tracking-wider text-slate-100">
              MISSION TELEMETRY HUD
            </span>
          </div>

          <div className="flex items-center gap-1 p-0.5 rounded-lg bg-slate-950 border border-slate-800">
            <button
              onClick={() => {
                soundFX.playBlip(1100, 'sine');
                setActiveTab('gauges');
              }}
              className={`px-2.5 py-1 rounded text-[10px] font-mono-tactical font-semibold transition-colors ${
                activeTab === 'gauges'
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Gauges & Trend
            </button>
            <button
              onClick={() => {
                soundFX.playBlip(1100, 'sine');
                setActiveTab('sensors');
              }}
              className={`px-2.5 py-1 rounded text-[10px] font-mono-tactical font-semibold transition-colors ${
                activeTab === 'sensors'
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Sensor Array
            </button>
          </div>
        </div>

        {activeTab === 'gauges' ? (
          <>
            {/* 4 Circular Animated Gauges Grid */}
            <div className="grid grid-cols-2 gap-2.5">
              <CircularGauge
                label="Rainfall Rate"
                value={rainfallRate}
                unit="mm/h"
                min={0}
                max={200}
                warningThreshold={65}
                criticalThreshold={130}
                icon={<CloudRain className="w-3.5 h-3.5 text-cyan-400" />}
              />

              <CircularGauge
                label="Seismic PPV"
                value={seismicRichter}
                unit="M_w"
                min={0}
                max={10.0}
                warningThreshold={3.8}
                criticalThreshold={6.2}
                icon={<Activity className="w-3.5 h-3.5 text-red-400" />}
              />

              <CircularGauge
                label="Soil Saturation"
                value={soilSaturation}
                unit="%"
                min={0}
                max={100}
                warningThreshold={70}
                criticalThreshold={88}
                icon={<Droplet className="w-3.5 h-3.5 text-emerald-400" />}
              />

              <CircularGauge
                label="Slope Tilt Deviation"
                value={slopeTilt}
                unit="°"
                min={0}
                max={20.0}
                warningThreshold={6.0}
                criticalThreshold={12.0}
                icon={<Compass className="w-3.5 h-3.5 text-amber-400" />}
              />
            </div>

            {/* Recharts Streaming Line Chart */}
            <TelemetryGraph />

            {/* Tactical Advisory / Threat Matrix Summary */}
            <div className={`p-3 rounded-xl border text-xs font-mono-tactical transition-colors ${
              threatLevel === 'CRITICAL'
                ? 'bg-red-950/40 border-red-500/60 text-red-200'
                : threatLevel === 'HIGH'
                ? 'bg-amber-950/40 border-amber-500/60 text-amber-200'
                : threatLevel === 'ELEVATED'
                ? 'bg-yellow-950/30 border-yellow-500/40 text-yellow-200'
                : 'bg-slate-950/50 border-slate-800/80 text-slate-300'
            }`}>
              <div className="flex items-center gap-1.5 font-bold mb-1">
                <ShieldAlert className="w-3.5 h-3.5 text-red-400" />
                <span>TACTICAL HAZARD ADVISORY: {threatLevel}</span>
              </div>
              <p className="text-[11px] opacity-90 leading-relaxed">
                {threatLevel === 'CRITICAL'
                  ? 'CRITICAL EXCEEDANCE: High flash-flood / slope failure probability. Automated sirens dispatched to Sector 4 and Riverbed Basin.'
                  : threatLevel === 'HIGH'
                  ? 'ELEVATED RISK: Precipitation or seismic shear approaching critical shear envelope. Sensor telemetry polling increased to 100ms.'
                  : threatLevel === 'ELEVATED'
                  ? 'MONITORING: Localized atmospheric flux observed. Mesh geofence active.'
                  : 'ALL SYSTEMS NOMINAL: Soil pore pressure and slope stability within safe operational thresholds.'}
              </p>
            </div>
          </>
        ) : (
          <SensorInspector />
        )}
      </div>
    </div>
  );
};
