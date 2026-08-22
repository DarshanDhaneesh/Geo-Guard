import React from 'react';
import { useDisaster } from '../../context/DisasterContext';
import { 
  AlertTriangle, 
  AlertCircle, 
  Info, 
  Check, 
  Trash2, 
  FileText 
} from 'lucide-react';

export const IncidentLog: React.FC = () => {
  const { alerts, acknowledgeAlert, clearAlerts } = useDisaster();

  return (
    <div className="space-y-2 select-none">
      <div className="flex items-center justify-between pb-1.5 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <FileText className="w-3.5 h-3.5 text-cyan-400" />
          <span className="text-xs font-bold font-mono-tactical text-slate-200">
            INCIDENT LOG & ACTION DISPATCH ({alerts.length})
          </span>
        </div>

        {alerts.length > 0 && (
          <button
            onClick={clearAlerts}
            className="text-[10px] font-mono-tactical text-slate-400 hover:text-red-400 flex items-center gap-1 transition-colors"
          >
            <Trash2 className="w-3 h-3" /> Clear Log
          </button>
        )}
      </div>

      <div className="space-y-1.5 max-h-[140px] overflow-y-auto pr-1">
        {alerts.length === 0 ? (
          <div className="p-3 rounded-lg bg-slate-950/40 text-center text-xs font-mono-tactical text-slate-500">
            NO ACTIVE THREAT INCIDENTS DETECTED
          </div>
        ) : (
          alerts.map((alert) => {
            const isCrit = alert.level === 'CRITICAL';
            const isWarn = alert.level === 'WARNING';

            return (
              <div
                key={alert.id}
                className={`p-2 rounded-lg border text-xs font-mono-tactical flex items-center justify-between gap-3 transition-all ${
                  isCrit
                    ? 'bg-red-950/50 border-red-500/60 text-red-200'
                    : isWarn
                    ? 'bg-amber-950/40 border-amber-500/50 text-amber-200'
                    : 'bg-slate-950/60 border-slate-800 text-slate-300'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <div className="shrink-0">
                    {isCrit ? (
                      <AlertCircle className="w-4 h-4 text-red-400 animate-pulse" />
                    ) : isWarn ? (
                      <AlertTriangle className="w-4 h-4 text-amber-400" />
                    ) : (
                      <Info className="w-4 h-4 text-cyan-400" />
                    )}
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-slate-400">[{alert.timestamp}]</span>
                      <span className="font-bold truncate">{alert.title}</span>
                      <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-900 border border-slate-700">
                        {alert.sensorId}
                      </span>
                    </div>
                    <div className="text-[11px] opacity-80 truncate">{alert.message}</div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <div className="text-right hidden sm:block">
                    <div className="text-[10px] text-slate-400">{alert.parameter}</div>
                    <div className="font-bold text-slate-100">{alert.value}</div>
                  </div>

                  {!alert.acknowledged ? (
                    <button
                      onClick={() => acknowledgeAlert(alert.id)}
                      className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-[10px] border border-slate-600 flex items-center gap-1 transition-colors"
                    >
                      <Check className="w-3 h-3 text-emerald-400" /> ACK
                    </button>
                  ) : (
                    <span className="text-[10px] text-emerald-400 font-semibold px-2 py-0.5 rounded bg-emerald-950/60 border border-emerald-500/30">
                      ACKED
                    </span>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
