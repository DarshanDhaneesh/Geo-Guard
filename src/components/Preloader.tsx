import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, Radio, Cpu, Terminal, CheckCircle, Zap } from 'lucide-react';
import { useDisaster } from '../context/DisasterContext';

const DIAGNOSTIC_STEPS = [
  { hex: '0x7FA1', module: 'TERRAIN_ELEVATION_MESH', desc: 'Synthesizing 140x140 vertex-displaced heightmap topography...' },
  { hex: '0x8BC2', module: 'SENSORY_ARRAY_TELEMETRY', desc: 'Synchronizing 16 multi-spectral geotechnical beacons...' },
  { hex: '0x9DF3', module: 'ATMOSPHERIC_DSP_AUDIO', desc: 'Calibrating Web Audio synthesized noise & sub-bass oscillators...' },
  { hex: '0xA1E4', module: 'GPU_WEATHER_PARTICLES', desc: 'Compiling 15,000+ GPU instanced particle weather shaders...' },
  { hex: '0xB3F5', module: 'SEISMIC_FAULT_MATRIX', desc: 'Establishing sub-surface fault line rift monitoring...' },
  { hex: '0xC9D6', module: 'MISSION_CONTROL_READY', desc: 'System online. Engaging tactical telemetry HUD...' }
];

export const Preloader: React.FC = () => {
  const { isPreloaderActive, setIsPreloaderActive, soundFX } = useDisaster();
  const [progress, setProgress] = useState(0);
  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);

  useEffect(() => {
    if (!isPreloaderActive) return;

    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        const next = Math.min(100, prev + Math.floor(Math.random() * 4) + 2);
        
        // Advance step indices
        const stepIdx = Math.min(
          DIAGNOSTIC_STEPS.length - 1,
          Math.floor((next / 100) * DIAGNOSTIC_STEPS.length)
        );
        setActiveStepIndex(stepIdx);
        setCompletedSteps((done) => {
          if (!done.includes(stepIdx) && stepIdx > 0) {
            return [...done, stepIdx - 1];
          }
          return done;
        });

        // Trigger subtle blip sound on increment
        if (next % 12 === 0) {
          soundFX.playBlip(1100 + next * 4, 'sine', 0.02);
        }

        return next;
      });
    }, 45);

    return () => clearInterval(interval);
  }, [isPreloaderActive, soundFX]);

  // When progress hits 100%, trigger startup chime and transition out
  useEffect(() => {
    if (progress === 100 && isPreloaderActive) {
      soundFX.playStartupChime();
      const timer = setTimeout(() => {
        setIsPreloaderActive(false);
      }, 700);
      return () => clearTimeout(timer);
    }
  }, [progress, isPreloaderActive, setIsPreloaderActive, soundFX]);

  const handleSkip = () => {
    soundFX.playStartupChime();
    setIsPreloaderActive(false);
  };

  return (
    <AnimatePresence>
      {isPreloaderActive && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{
            opacity: 0,
            scale: 1.08,
            filter: 'blur(12px)',
            transition: { duration: 0.75, ease: [0.16, 1, 0.3, 1] }
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#050811] text-slate-100 overflow-hidden select-none"
        >
          {/* Animated Background Grid & Hologram Rings */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(16,185,129,0.18),rgba(255,255,255,0))]" />
          <div className="absolute inset-0 scanlines opacity-50 pointer-events-none" />

          {/* Glowing Radial Core */}
          <div className="absolute w-[500px] h-[500px] rounded-full bg-emerald-500/10 blur-[100px] animate-pulse pointer-events-none" />

          {/* Tactical Terminal HUD Card */}
          <div className="relative w-full max-w-2xl mx-4 p-8 rounded-2xl tactical-glass border border-emerald-500/40 shadow-[0_0_50px_rgba(16,185,129,0.2)]">
            {/* Header / Brand */}
            <div className="flex items-center justify-between pb-4 mb-6 border-b border-slate-800">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-400">
                  <Shield className="w-6 h-6 animate-pulse" />
                </div>
                <div>
                  <div className="text-xl font-bold tracking-wider font-orbitron text-slate-100 flex items-center gap-2">
                    GEOGUARD <span className="text-emerald-400">HYPER-3D</span>
                  </div>
                  <div className="text-xs text-slate-400 font-mono-tactical">
                    DYNAMIC DISASTER & ATMOSPHERIC THREAT MATRIX
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 font-mono-tactical text-xs text-emerald-400 bg-emerald-950/60 px-3 py-1.5 rounded-lg border border-emerald-500/30">
                <Radio className="w-3.5 h-3.5 animate-spin" style={{ animationDuration: '6s' }} />
                <span>LINK: CALIBRATING</span>
              </div>
            </div>

            {/* Diagnostic Hex Status Terminal List */}
            <div className="space-y-2 mb-6 font-mono-tactical text-xs">
              <div className="text-[11px] text-slate-500 uppercase tracking-wider flex items-center gap-1.5 mb-3">
                <Terminal className="w-3.5 h-3.5 text-emerald-400" />
                System Diagnostic Telemetry Stream
              </div>

              {DIAGNOSTIC_STEPS.map((step, idx) => {
                const isCurrent = idx === activeStepIndex;
                const isDone = completedSteps.includes(idx) || progress === 100;

                return (
                  <div
                    key={step.hex}
                    className={`flex items-center justify-between p-2 rounded-lg transition-all duration-200 ${
                      isCurrent
                        ? 'bg-emerald-950/40 border border-emerald-500/40 text-emerald-300'
                        : isDone
                        ? 'bg-slate-900/40 text-slate-400 border border-slate-800/40'
                        : 'opacity-40 text-slate-600'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      {isDone ? (
                        <CheckCircle className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      ) : isCurrent ? (
                        <Zap className="w-3.5 h-3.5 text-emerald-400 animate-bounce shrink-0" />
                      ) : (
                        <Cpu className="w-3.5 h-3.5 text-slate-600 shrink-0" />
                      )}
                      <span className="text-[10px] text-slate-500">{step.hex}</span>
                      <span className="font-semibold">{step.module}</span>
                    </div>

                    <span className="text-[10px] text-right truncate max-w-[240px]">
                      {isDone ? 'COMPLETE [100%]' : isCurrent ? step.desc : 'PENDING'}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Progress Bar & Percentage Readout */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-mono-tactical">
                <span className="text-slate-400">ATMOSPHERIC MATRIX INITIALIZATION</span>
                <span className="text-emerald-400 font-bold text-sm">{progress}%</span>
              </div>

              <div className="h-2 w-full rounded-full bg-slate-900 overflow-hidden border border-slate-800 p-0.5">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-cyan-500 via-emerald-400 to-emerald-300 shadow-[0_0_12px_rgba(16,185,129,0.8)]"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            {/* Skip Button */}
            <div className="mt-6 flex justify-end">
              <button
                onClick={handleSkip}
                className="text-xs font-mono-tactical text-slate-400 hover:text-emerald-300 px-3 py-1 rounded border border-slate-800 hover:border-emerald-500/40 transition-colors"
              >
                BYPASS PRELOADER &gt;&gt;
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
