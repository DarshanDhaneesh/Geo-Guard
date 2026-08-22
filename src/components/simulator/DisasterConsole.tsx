import React, { useState } from 'react';
import { 
  Sliders, 
  CloudRain, 
  Activity, 
  Compass, 
  Thermometer, 
  Zap, 
  Download, 
  ChevronDown, 
  ChevronUp,
  FileSpreadsheet
} from 'lucide-react';
import { useDisaster } from '../../context/DisasterContext';
import { IncidentLog } from './IncidentLog';
import { ExportReportModal } from './ExportReportModal';

export const DisasterConsole: React.FC = () => {
  const {
    rainfallRate,
    setRainfallRate,
    seismicRichter,
    setSeismicRichter,
    slopeTilt,
    setSlopeTilt,
    temperature,
    setTemperature,
    triggerScenario,
    triggerEarthquakeJitter,
    triggerLightning,
    soundFX
  } = useDisaster();

  const [isExpanded, setIsExpanded] = useState(true);
  const [activeTab, setActiveTab] = useState<'sliders' | 'incidents'>('sliders');
  const [isExportOpen, setIsExportOpen] = useState(false);

  return (
    <>
      <div className="relative w-full z-20 select-none">
        {/* Expand / Collapse Floating Tab Button */}
        <div className="flex justify-center -mb-2">
          <button
            onClick={() => {
              soundFX.playSweep(isExpanded ? 'close' : 'open');
              setIsExpanded(!isExpanded);
            }}
            className="px-4 py-1 rounded-t-xl tactical-glass border-t border-x border-slate-700/80 text-[11px] font-mono-tactical text-slate-300 hover:text-white flex items-center gap-1.5 shadow-lg transition-colors"
          >
            <Sliders className="w-3 h-3 text-cyan-400" />
            <span>DISASTER SIMULATOR & THREAT CONSOLE</span>
            {isExpanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
          </button>
        </div>

        {/* Main Console Body */}
        {isExpanded && (
          <div className="w-full tactical-glass border-t border-slate-800/80 p-3.5 px-6 animate-in slide-in-from-bottom-2 duration-200 shadow-2xl">
            {/* Top Toolbar */}
            <div className="flex items-center justify-between pb-2 mb-3 border-b border-slate-800/80">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    soundFX.playBlip(1100, 'sine');
                    setActiveTab('sliders');
                  }}
                  className={`px-3 py-1 rounded-lg text-xs font-mono-tactical font-semibold flex items-center gap-1.5 transition-colors ${
                    activeTab === 'sliders'
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Sliders className="w-3.5 h-3.5" /> Real-Time Parameter Controls
                </button>

                <button
                  onClick={() => {
                    soundFX.playBlip(1100, 'sine');
                    setActiveTab('incidents');
                  }}
                  className={`px-3 py-1 rounded-lg text-xs font-mono-tactical font-semibold flex items-center gap-1.5 transition-colors ${
                    activeTab === 'incidents'
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <FileSpreadsheet className="w-3.5 h-3.5" /> Incident Logs & Dispatch
                </button>
              </div>

              {/* Quick Scenario Triggers */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    soundFX.playBlip(1400, 'triangle');
                    triggerEarthquakeJitter(1.5);
                    triggerScenario('landslide');
                  }}
                  className="px-2.5 py-1 rounded-lg bg-red-950/60 hover:bg-red-900/80 border border-red-500/40 text-red-300 text-xs font-mono-tactical font-semibold transition-colors flex items-center gap-1"
                >
                  <Zap className="w-3 h-3 text-red-400" /> Trigger 7.8M Tremor
                </button>

                <button
                  onClick={() => {
                    soundFX.playBlip(1400, 'triangle');
                    triggerLightning();
                    triggerScenario('flash_flood');
                  }}
                  className="px-2.5 py-1 rounded-lg bg-cyan-950/60 hover:bg-cyan-900/80 border border-cyan-500/40 text-cyan-300 text-xs font-mono-tactical font-semibold transition-colors flex items-center gap-1"
                >
                  <CloudRain className="w-3 h-3 text-cyan-400" /> Trigger Monsoon
                </button>

                <button
                  onClick={() => {
                    soundFX.playBlip(1100, 'sine');
                    setIsExportOpen(true);
                  }}
                  className="px-3 py-1 rounded-lg bg-slate-900 hover:bg-slate-850 border border-slate-700 text-slate-200 text-xs font-mono-tactical font-semibold transition-colors flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5 text-emerald-400" /> Export Mission Report
                </button>
              </div>
            </div>

            {/* Tab Contents */}
            {activeTab === 'sliders' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* 1. Rainfall Rate Slider */}
                <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80">
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-1.5 text-xs font-mono-tactical font-bold text-cyan-400">
                      <CloudRain className="w-3.5 h-3.5" /> Rainfall Rate
                    </div>
                    <span className="text-xs font-mono-tactical font-semibold text-slate-200">
                      {rainfallRate} <span className="text-[10px] text-slate-400">mm/h</span>
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="200"
                    step="1"
                    value={rainfallRate}
                    onChange={(e) => {
                      const val = parseInt(e.target.value);
                      setRainfallRate(val);
                      soundFX.setRainIntensity(val);
                    }}
                    className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
                  />
                  <div className="flex justify-between text-[9px] font-mono-tactical text-slate-500 mt-1">
                    <span>0 (Dry)</span>
                    <span>100 (Heavy)</span>
                    <span>200 (Torrential)</span>
                  </div>
                </div>

                {/* 2. Seismic Richter Slider */}
                <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80">
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-1.5 text-xs font-mono-tactical font-bold text-red-400">
                      <Activity className="w-3.5 h-3.5" /> Seismic Tremor
                    </div>
                    <span className="text-xs font-mono-tactical font-semibold text-slate-200">
                      {seismicRichter.toFixed(1)} <span className="text-[10px] text-slate-400">Richter</span>
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="10.0"
                    step="0.1"
                    value={seismicRichter}
                    onChange={(e) => {
                      const val = parseFloat(e.target.value);
                      setSeismicRichter(val);
                      if (val > 3.0) {
                        triggerEarthquakeJitter(Math.min(1.2, val * 0.12));
                      }
                    }}
                    className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-red-400"
                  />
                  <div className="flex justify-between text-[9px] font-mono-tactical text-slate-500 mt-1">
                    <span>0.0 (Quiescent)</span>
                    <span>5.0 (Moderate)</span>
                    <span>10.0 (Cataclysmic)</span>
                  </div>
                </div>

                {/* 3. Slope Slip Angle Slider */}
                <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80">
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-1.5 text-xs font-mono-tactical font-bold text-amber-400">
                      <Compass className="w-3.5 h-3.5" /> Slope Tilt Deviation
                    </div>
                    <span className="text-xs font-mono-tactical font-semibold text-slate-200">
                      {slopeTilt.toFixed(1)} <span className="text-[10px] text-slate-400">deg</span>
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="20.0"
                    step="0.2"
                    value={slopeTilt}
                    onChange={(e) => {
                      const val = parseFloat(e.target.value);
                      setSlopeTilt(val);
                      soundFX.playBlip(900 + val * 40, 'sine', 0.02);
                    }}
                    className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-400"
                  />
                  <div className="flex justify-between text-[9px] font-mono-tactical text-slate-500 mt-1">
                    <span>0° (Stable)</span>
                    <span>10° (Shear Warning)</span>
                    <span>20° (Landslide)</span>
                  </div>
                </div>

                {/* 4. Thermal / Surface Temp Slider */}
                <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80">
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-1.5 text-xs font-mono-tactical font-bold text-orange-400">
                      <Thermometer className="w-3.5 h-3.5" /> Surface Temperature
                    </div>
                    <span className="text-xs font-mono-tactical font-semibold text-slate-200">
                      {temperature.toFixed(1)} <span className="text-[10px] text-slate-400">°C</span>
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="65.0"
                    step="0.5"
                    value={temperature}
                    onChange={(e) => {
                      const val = parseFloat(e.target.value);
                      setTemperature(val);
                      soundFX.playBlip(800 + val * 20, 'sine', 0.02);
                    }}
                    className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-orange-400"
                  />
                  <div className="flex justify-between text-[9px] font-mono-tactical text-slate-500 mt-1">
                    <span>0°C (Frost)</span>
                    <span>35°C (Warm)</span>
                    <span>65°C (Firestorm)</span>
                  </div>
                </div>
              </div>
            ) : (
              <IncidentLog />
            )}
          </div>
        )}
      </div>

      {/* Export Report Modal */}
      <ExportReportModal isOpen={isExportOpen} onClose={() => setIsExportOpen(false)} />
    </>
  );
};
