import React, { useState } from 'react';
import { useDisaster } from '../../context/DisasterContext';
import { 
  Download, 
  FileText, 
  Check, 
  X, 
  ShieldCheck, 
  Copy 
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ExportReportModal: React.FC<ExportModalProps> = ({ isOpen, onClose }) => {
  const { 
    threatLevel, 
    rainfallRate, 
    seismicRichter, 
    slopeTilt, 
    soilSaturation, 
    temperature,
    sensors, 
    alerts,
    soundFX 
  } = useDisaster();

  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const reportData = {
    system: "GeoGuard Hyper-3D Dynamic Disaster Matrix",
    generatedAt: new Date().toISOString(),
    threatLevel,
    metrics: {
      rainfallRate: `${rainfallRate} mm/h`,
      seismicRichter: `${seismicRichter} M_w`,
      slopeTilt: `${slopeTilt}°`,
      soilSaturation: `${soilSaturation}%`,
      surfaceTemp: `${temperature}°C`
    },
    sensorStatus: sensors.map(s => ({
      code: s.code,
      name: s.name,
      elevation: `${s.elevation}m`,
      status: s.status,
      battery: `${s.battery}%`,
      signal: `${s.signal}%`
    })),
    activeAlerts: alerts
  };

  const jsonString = JSON.stringify(reportData, null, 2);

  const handleCopy = () => {
    navigator.clipboard.writeText(jsonString);
    setCopied(true);
    soundFX.playBlip(1300, 'triangle');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    soundFX.playStartupChime();
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 }
    });

    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `GeoGuard_Mission_Report_${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md select-none animate-in fade-in duration-200">
      <div className="w-full max-w-xl p-6 rounded-2xl tactical-glass border border-emerald-500/50 shadow-2xl relative">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="text-base font-bold font-orbitron text-slate-100">
                EXPORT MISSION TELEMETRY REPORT
              </div>
              <div className="text-xs text-slate-400 font-mono-tactical">
                Standardized ISO Geohazard Assessment Payload
              </div>
            </div>
          </div>

          <button
            onClick={() => {
              soundFX.playBlip(800, 'sine');
              onClose();
            }}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* JSON Code Viewer */}
        <div className="mb-4">
          <div className="flex items-center justify-between text-[11px] font-mono-tactical text-slate-400 mb-1.5 px-1">
            <span className="flex items-center gap-1">
              <FileText className="w-3.5 h-3.5 text-cyan-400" /> payload_preview.json
            </span>
            <span className="text-emerald-400">Status: Validated</span>
          </div>

          <pre className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 text-[11px] font-mono-tactical text-slate-300 max-h-56 overflow-y-auto leading-relaxed scrollbar-thin">
            {jsonString}
          </pre>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            onClick={handleCopy}
            className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-850 border border-slate-700 text-xs font-mono-tactical font-semibold text-slate-200 flex items-center gap-2 transition-colors"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4 text-cyan-400" />}
            {copied ? 'COPIED TO CLIPBOARD' : 'COPY JSON PAYLOAD'}
          </button>

          <button
            onClick={handleDownload}
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-slate-950 text-xs font-mono-tactical font-bold flex items-center gap-2 transition-all shadow-[0_0_15px_rgba(16,185,129,0.4)]"
          >
            <Download className="w-4 h-4" /> DOWNLOAD TELEMETRY REPORT
          </button>
        </div>
      </div>
    </div>
  );
};
