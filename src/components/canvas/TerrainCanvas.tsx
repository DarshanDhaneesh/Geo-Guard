import React, { useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { useDisaster } from '../../context/DisasterContext';
import { TopographicTerrain } from './TopographicTerrain';
import { SensorBeacons } from './SensorBeacons';
import { WeatherParticles } from './WeatherParticles';
import { LightningEffect } from './LightningEffect';
import { CameraRig } from './CameraRig';
import { 
  Compass, 
  Eye, 
  Crosshair, 
  Activity, 
  Maximize2, 
  RotateCw, 
  MapPin,
  Flame,
  CloudRain,
  Mountain,
  CheckCircle2,
  X
} from 'lucide-react';

export const TerrainCanvas: React.FC = () => {
  const { 
    theme, 
    disasterMode, 
    rainfallRate, 
    temperature,
    seismicRichter,
    selectedSensor,
    setSelectedSensor,
    cameraPreset,
    setCameraPreset,
    windSpeed,
    windDirection,
    lightningTrigger,
    soundFX
  } = useDisaster();

  // Dynamic Theme Colors for Lighting & Fog
  const themeVisuals = useMemo(() => {
    switch (theme) {
      case 'cyber-tactical':
        return {
          bg: '#070B14',
          fog: disasterMode === 'flash_flood' ? '#03060C' : '#070B14',
          ambient: disasterMode === 'flash_flood' ? '#08101E' : '#0F2038',
          dirLight: '#38BDF8',
          dirIntensity: 1.4
        };
      case 'infrared-thermal':
        return {
          bg: '#090606',
          fog: '#090606',
          ambient: '#1C0A0A',
          dirLight: '#FB923C',
          dirIntensity: 1.6
        };
      case 'deep-bioluminescence':
        return {
          bg: '#030718',
          fog: '#030718',
          ambient: '#0D1138',
          dirLight: '#A855F7',
          dirIntensity: 1.3
        };
      case 'clean-scifi-frost':
        return {
          bg: '#0F172A',
          fog: '#0F172A',
          ambient: '#334155',
          dirLight: '#FFFFFF',
          dirIntensity: 1.8
        };
    }
  }, [theme, disasterMode]);

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#070B14]">
      {/* 3D WebGL Canvas */}
      <Canvas
        shadows
        camera={{ position: [35, 25, 35], fov: 45 }}
        gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
      >
        <color attach="background" args={[themeVisuals.bg]} />
        <fog attach="fog" args={[themeVisuals.fog, 25, 75]} />

        {/* Ambient & Directional Lighting */}
        <ambientLight color={themeVisuals.ambient} intensity={0.9} />
        <directionalLight
          position={[25, 40, 20]}
          color={themeVisuals.dirLight}
          intensity={themeVisuals.dirIntensity}
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
          shadow-camera-far={90}
          shadow-camera-left={-28}
          shadow-camera-right={28}
          shadow-camera-top={28}
          shadow-camera-bottom={-28}
        />
        <directionalLight
          position={[-20, 15, -20]}
          color="#06B6D4"
          intensity={0.4}
        />

        {/* 3D Scene Components */}
        <TopographicTerrain />
        <SensorBeacons />
        <WeatherParticles />
        <LightningEffect />
        <CameraRig />
      </Canvas>

      {/* Lightning Flash Overlay */}
      {lightningTrigger > 0 && (
        <div
          key={lightningTrigger}
          className="absolute inset-0 bg-cyan-100/25 pointer-events-none transition-opacity duration-150 animate-out fade-out"
        />
      )}

      {/* Scanlines Effect */}
      <div className="absolute inset-0 scanlines opacity-40 pointer-events-none" />

      {/* Floating Tactical Overlay Top-Left: Coordinate HUD & Environmental Readout */}
      <div className="absolute top-4 left-4 flex flex-col gap-2 z-10 pointer-events-none">
        <div className="tactical-glass px-3.5 py-2 rounded-lg pointer-events-auto flex items-center gap-3 text-xs font-mono-tactical">
          <div className="flex items-center gap-1.5 text-emerald-400">
            <Crosshair className="w-3.5 h-3.5 animate-spin" style={{ animationDuration: '10s' }} />
            <span className="font-semibold tracking-wider">GEO-GRID: 34.0522° N, 118.2437° W</span>
          </div>
          <span className="text-slate-600">|</span>
          <span className="text-slate-300">SURFACE ELEV: 480m - 2680m</span>
        </div>

        {/* Active Weather Condition Badge */}
        <div className="tactical-glass px-3 py-1.5 rounded-lg pointer-events-auto flex items-center gap-2 text-xs font-mono-tactical w-fit">
          {disasterMode === 'flash_flood' ? (
            <span className="flex items-center gap-1.5 text-cyan-400 font-medium">
              <CloudRain className="w-3.5 h-3.5 animate-bounce" /> MONSOON TORRENT ({rainfallRate} mm/h)
            </span>
          ) : disasterMode === 'landslide' ? (
            <span className="flex items-center gap-1.5 text-amber-400 font-medium">
              <Mountain className="w-3.5 h-3.5 animate-pulse" /> SEISMIC DISPLACEMENT ({seismicRichter} R)
            </span>
          ) : disasterMode === 'wildfire' ? (
            <span className="flex items-center gap-1.5 text-red-400 font-medium">
              <Flame className="w-3.5 h-3.5 animate-pulse" /> THERMAL ANOMALY ({temperature}°C)
            </span>
          ) : (
            <span className="flex items-center gap-1.5 text-emerald-400 font-medium">
              <CheckCircle2 className="w-3.5 h-3.5" /> ATMOSPHERIC NOMINAL
            </span>
          )}
        </div>
      </div>

      {/* Floating Tactical Overlay Top-Right: Wind Vector & Compass Rose */}
      <div className="absolute top-4 right-4 z-10 pointer-events-auto flex items-center gap-2.5">
        <div className="tactical-glass px-3.5 py-2 rounded-lg flex items-center gap-3 text-xs font-mono-tactical text-slate-300">
          <div className="relative flex items-center justify-center w-6 h-6 rounded-full border border-slate-700 bg-slate-900/80">
            <Compass
              className="w-4 h-4 text-cyan-400 transition-transform duration-500"
              style={{ transform: `rotate(${windDirection}deg)` }}
            />
          </div>
          <div>
            <div className="text-[10px] text-slate-400 font-medium">WIND VECTOR</div>
            <div className="font-bold text-slate-100">{windSpeed} km/h • {windDirection}° N</div>
          </div>
        </div>
      </div>

      {/* Floating Camera Viewpoint Selector Bar (Bottom Center of 3D Canvas) */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 pointer-events-auto">
        <div className="tactical-glass px-2.5 py-1.5 rounded-xl flex items-center gap-1.5 shadow-2xl border border-slate-700/60">
          <span className="text-[10px] font-mono-tactical text-slate-400 px-2 flex items-center gap-1">
            <Eye className="w-3 h-3 text-cyan-400" /> CAMERA:
          </span>

          <button
            onClick={() => setCameraPreset('orbit')}
            className={`px-2.5 py-1 rounded-lg text-xs font-mono-tactical transition-all duration-150 flex items-center gap-1 ${
              cameraPreset === 'orbit'
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/50 shadow-[0_0_10px_rgba(16,185,129,0.3)]'
                : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <RotateCw className="w-3 h-3" /> Orbit 360
          </button>

          <button
            onClick={() => setCameraPreset('ridge')}
            className={`px-2.5 py-1 rounded-lg text-xs font-mono-tactical transition-all duration-150 flex items-center gap-1 ${
              cameraPreset === 'ridge'
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/50 shadow-[0_0_10px_rgba(16,185,129,0.3)]'
                : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <Mountain className="w-3 h-3" /> Alpha Ridge
          </button>

          <button
            onClick={() => setCameraPreset('fault')}
            className={`px-2.5 py-1 rounded-lg text-xs font-mono-tactical transition-all duration-150 flex items-center gap-1 ${
              cameraPreset === 'fault'
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/50 shadow-[0_0_10px_rgba(245,158,11,0.3)]'
                : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <Crosshair className="w-3 h-3" /> Fault Rift
          </button>

          <button
            onClick={() => setCameraPreset('thermal')}
            className={`px-2.5 py-1 rounded-lg text-xs font-mono-tactical transition-all duration-150 flex items-center gap-1 ${
              cameraPreset === 'thermal'
                ? 'bg-red-500/20 text-red-300 border border-red-500/50 shadow-[0_0_10px_rgba(239,68,68,0.3)]'
                : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <Flame className="w-3 h-3" /> Thermal Summit
          </button>

          <button
            onClick={() => setCameraPreset('ortho')}
            className={`px-2.5 py-1 rounded-lg text-xs font-mono-tactical transition-all duration-150 flex items-center gap-1 ${
              cameraPreset === 'ortho'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/50 shadow-[0_0_10px_rgba(6,182,212,0.3)]'
                : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <Maximize2 className="w-3 h-3" /> Top-Down Ortho
          </button>
        </div>
      </div>

      {/* Selected Sensor Spotlight Card Overlay (When a node is clicked) */}
      {selectedSensor && (
        <div className="absolute bottom-16 left-4 z-20 pointer-events-auto animate-in slide-in-from-bottom-4 duration-200">
          <div className="tactical-glass p-3.5 rounded-xl max-w-sm border border-emerald-500/40 shadow-2xl backdrop-blur-2xl">
            <div className="flex items-center justify-between gap-3 mb-2 pb-2 border-b border-slate-700/60">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-100 font-orbitron">{selectedSensor.code}: {selectedSensor.name}</div>
                  <div className="text-[10px] text-slate-400 font-mono-tactical capitalize">{selectedSensor.type} Sensor Node</div>
                </div>
              </div>
              <button
                onClick={() => {
                  soundFX.playBlip(800, 'sine');
                  setSelectedSensor(null);
                }}
                className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs font-mono-tactical mb-3">
              <div className="p-2 rounded-lg bg-slate-950/50 border border-slate-800">
                <div className="text-[10px] text-slate-400">Elevation</div>
                <div className="font-semibold text-emerald-400">{selectedSensor.elevation} m</div>
              </div>
              <div className="p-2 rounded-lg bg-slate-950/50 border border-slate-800">
                <div className="text-[10px] text-slate-400">Battery / Signal</div>
                <div className="font-semibold text-cyan-400">{selectedSensor.battery}% / {selectedSensor.signal}%</div>
              </div>
              <div className="p-2 rounded-lg bg-slate-950/50 border border-slate-800">
                <div className="text-[10px] text-slate-400">Moisture / Tilt</div>
                <div className="font-semibold text-amber-400">{selectedSensor.saturation}% / {selectedSensor.tilt}°</div>
              </div>
              <div className="p-2 rounded-lg bg-slate-950/50 border border-slate-800">
                <div className="text-[10px] text-slate-400">Temp / Vibration</div>
                <div className="font-semibold text-slate-200">{selectedSensor.temperature}°C / {selectedSensor.vibration} R</div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  soundFX.playBlip(1300, 'triangle');
                }}
                className="flex-1 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-bold text-xs font-mono-tactical transition-colors flex items-center justify-center gap-1.5"
              >
                <Activity className="w-3.5 h-3.5" /> Run Diagnostic
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
