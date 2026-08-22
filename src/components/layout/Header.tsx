import React, { useState } from 'react';
import { 
  Shield, 
  Radio, 
  Volume2, 
  VolumeX, 
  Palette, 
  CloudRain, 
  Mountain, 
  Flame, 
  CheckCircle2, 
  AlertTriangle,
  RotateCcw,
  Sparkles,
  ChevronDown
} from 'lucide-react';
import { useDisaster } from '../../context/DisasterContext';
import type { ThemeMode, DisasterMode } from '../../types/disaster';

export const Header: React.FC = () => {
  const {
    theme,
    setTheme,
    disasterMode,
    threatLevel,
    triggerScenario,
    resetToNominal,
    setIsPreloaderActive,
    soundFX
  } = useDisaster();

  const [themeDropdownOpen, setThemeDropdownOpen] = useState(false);
  const [audioFlyoutOpen, setAudioFlyoutOpen] = useState(false);

  const THEMES: { id: ThemeMode; label: string; color: string; desc: string }[] = [
    { id: 'cyber-tactical', label: 'Cyber Tactical', color: '#10B981', desc: 'Obsidian & Laser Emerald' },
    { id: 'infrared-thermal', label: 'Infrared Thermal', color: '#EF4444', desc: 'FLIR Heatmap & Crimson' },
    { id: 'deep-bioluminescence', label: 'Deep Bioluminescence', color: '#8B5CF6', desc: 'Midnight Abyssal & Ultraviolet' },
    { id: 'clean-scifi-frost', label: 'Clean Sci-Fi Frost', color: '#0284C7', desc: 'Polar Titanium & Ice Blue' }
  ];

  const DISASTER_MODES: { id: DisasterMode; label: string; icon: React.ComponentType<{ className?: string }>; color: string }[] = [
    { id: 'nominal', label: 'Nominal Sky', icon: CheckCircle2, color: 'text-emerald-400' },
    { id: 'flash_flood', label: 'Flash Flood', icon: CloudRain, color: 'text-cyan-400' },
    { id: 'landslide', label: 'Landslide / Quake', icon: Mountain, color: 'text-amber-400' },
    { id: 'wildfire', label: 'Wildfire Stress', icon: Flame, color: 'text-red-400' }
  ];

  return (
    <header className="relative z-30 w-full px-4 py-2.5 tactical-glass border-b border-slate-800/80 flex items-center justify-between gap-3 select-none">
      {/* Brand & Live Status */}
      <div className="flex items-center gap-3.5">
        <div className="flex items-center gap-2.5">
          <div className="relative flex items-center justify-center p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.2)]">
            <Shield className="w-5 h-5" />
            <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
            </span>
          </div>

          <div>
            <div className="text-base font-bold tracking-wider font-orbitron text-slate-100 flex items-center gap-1.5">
              GEOGUARD <span className="text-emerald-400 font-black">HYPER-3D</span>
            </div>
            <div className="text-[10px] text-slate-400 font-mono-tactical tracking-tight">
              ATMOSPHERIC THREAT MATRIX v3.4
            </div>
          </div>
        </div>

        {/* Live Network Status Badge */}
        <div className="hidden lg:flex items-center gap-2 px-2.5 py-1 rounded-lg bg-slate-900/80 border border-slate-800 text-xs font-mono-tactical text-slate-300">
          <Radio className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
          <span>16 SENSORS ACTIVE</span>
        </div>

        {/* Threat Level Badge */}
        <div className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-mono-tactical font-bold border transition-colors ${
          threatLevel === 'CRITICAL'
            ? 'bg-red-950/80 border-red-500 text-red-300 shadow-[0_0_15px_rgba(239,68,68,0.5)] animate-pulse'
            : threatLevel === 'HIGH'
            ? 'bg-amber-950/80 border-amber-500 text-amber-300 shadow-[0_0_10px_rgba(245,158,11,0.3)]'
            : threatLevel === 'ELEVATED'
            ? 'bg-yellow-950/60 border-yellow-500/70 text-yellow-300'
            : 'bg-emerald-950/60 border-emerald-500/50 text-emerald-300'
        }`}>
          <AlertTriangle className="w-3.5 h-3.5" />
          <span>THREAT: {threatLevel}</span>
        </div>
      </div>

      {/* Center: Disaster Mode Quick Selectors */}
      <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-950/70 border border-slate-800/80">
        {DISASTER_MODES.map((mode) => {
          const Icon = mode.icon;
          const isActive = disasterMode === mode.id;

          return (
            <button
              key={mode.id}
              onClick={() => triggerScenario(mode.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono-tactical font-semibold flex items-center gap-1.5 transition-all duration-200 ${
                isActive
                  ? 'bg-slate-800 text-slate-100 border border-slate-600 shadow-md scale-105'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
              }`}
            >
              <Icon className={`w-3.5 h-3.5 ${mode.color}`} />
              <span className="hidden sm:inline">{mode.label}</span>
            </button>
          );
        })}
      </div>

      {/* Right: Theme Switcher, Sound Synthesizer, Reset Controls */}
      <div className="flex items-center gap-2">
        {/* Theme Selector Dropdown */}
        <div className="relative">
          <button
            onClick={() => {
              soundFX.playBlip(1200, 'sine');
              setThemeDropdownOpen(!themeDropdownOpen);
            }}
            className="px-2.5 py-1.5 rounded-lg bg-slate-900/80 hover:bg-slate-850 border border-slate-700/80 text-xs font-mono-tactical text-slate-200 flex items-center gap-1.5 transition-colors"
          >
            <Palette className="w-3.5 h-3.5 text-cyan-400" />
            <span className="hidden md:inline capitalize">{theme.replace('-', ' ')}</span>
            <ChevronDown className="w-3 h-3 text-slate-400" />
          </button>

          {themeDropdownOpen && (
            <div className="absolute right-0 mt-2 w-56 p-1.5 rounded-xl tactical-glass border border-slate-700 shadow-2xl z-50 animate-in fade-in zoom-in-95 duration-150">
              <div className="text-[10px] text-slate-400 font-mono-tactical px-2 py-1 uppercase tracking-wider">
                Visual Aesthetics Engine
              </div>
              {THEMES.map((t) => (
                <button
                  key={t.id}
                  onClick={() => {
                    setTheme(t.id);
                    setThemeDropdownOpen(false);
                  }}
                  className={`w-full p-2 rounded-lg text-left text-xs font-mono-tactical flex items-center justify-between transition-colors ${
                    theme === t.id ? 'bg-slate-800 text-white border border-slate-600' : 'text-slate-300 hover:bg-slate-900/80'
                  }`}
                >
                  <div>
                    <div className="font-semibold">{t.label}</div>
                    <div className="text-[10px] text-slate-400">{t.desc}</div>
                  </div>
                  <span
                    className="w-3 h-3 rounded-full border border-slate-600 shadow-sm"
                    style={{ backgroundColor: t.color }}
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Audio Synthesizer Toggle */}
        <div className="relative">
          <button
            onClick={() => {
              soundFX.playBlip(1400, 'sine');
              setAudioFlyoutOpen(!audioFlyoutOpen);
            }}
            className={`p-2 rounded-lg border text-xs font-mono-tactical flex items-center justify-center transition-colors ${
              soundFX.isMuted
                ? 'bg-slate-900/60 border-slate-800 text-slate-500'
                : 'bg-slate-900/80 border-slate-700/80 text-emerald-400 hover:bg-slate-850'
            }`}
            title="Audio Synthesizer Controls"
          >
            {soundFX.isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 animate-pulse" />}
          </button>

          {audioFlyoutOpen && (
            <div className="absolute right-0 mt-2 w-48 p-3 rounded-xl tactical-glass border border-slate-700 shadow-2xl z-50 animate-in fade-in duration-150">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-mono-tactical font-semibold text-slate-300">DSP Audio Synth</span>
                <button
                  onClick={soundFX.toggleMute}
                  className="text-[10px] font-mono-tactical px-2 py-0.5 rounded bg-slate-800 text-cyan-400 hover:bg-slate-700"
                >
                  {soundFX.isMuted ? 'UNMUTE' : 'MUTE'}
                </button>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-[10px] font-mono-tactical text-slate-400">
                  <span>Master Volume</span>
                  <span>{Math.round(soundFX.masterVolume * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={soundFX.masterVolume}
                  onChange={(e) => soundFX.setMasterVolume(parseFloat(e.target.value))}
                  className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-400"
                />
              </div>
            </div>
          )}
        </div>

        {/* Reset / Diagnostic Replay Button */}
        <button
          onClick={resetToNominal}
          className="p-2 rounded-lg bg-slate-900/80 hover:bg-slate-850 border border-slate-700/80 text-slate-300 hover:text-white transition-colors"
          title="Reset Telemetry to Nominal"
        >
          <RotateCcw className="w-4 h-4" />
        </button>

        {/* Re-run Boot Terminal */}
        <button
          onClick={() => {
            soundFX.playBlip(1500, 'triangle');
            setIsPreloaderActive(true);
          }}
          className="p-2 rounded-lg bg-slate-900/80 hover:bg-slate-850 border border-slate-700/80 text-emerald-400 hover:text-emerald-300 transition-colors"
          title="Re-run Diagnostic Preloader Boot"
        >
          <Sparkles className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};
