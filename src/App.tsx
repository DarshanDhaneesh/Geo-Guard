import React, { useEffect } from 'react';
import { DisasterProvider, useDisaster } from './context/DisasterContext';
import { Preloader } from './components/Preloader';
import { Header } from './components/layout/Header';
import { TerrainCanvas } from './components/canvas/TerrainCanvas';
import { TelemetrySidebar } from './components/telemetry/TelemetrySidebar';
import { DisasterConsole } from './components/simulator/DisasterConsole';

const MainLayout: React.FC = () => {
  const { soundFX } = useDisaster();

  // Unlock Web Audio API on first user interaction anywhere
  useEffect(() => {
    const handleFirstClick = () => {
      soundFX.unlockAudio();
      window.removeEventListener('click', handleFirstClick);
      window.removeEventListener('keydown', handleFirstClick);
    };
    window.addEventListener('click', handleFirstClick);
    window.addEventListener('keydown', handleFirstClick);
    return () => {
      window.removeEventListener('click', handleFirstClick);
      window.removeEventListener('keydown', handleFirstClick);
    };
  }, [soundFX]);

  return (
    <div className="relative h-screen w-screen flex flex-col bg-[#070B14] text-slate-100 overflow-hidden select-none font-sans">
      {/* Cinematic Terminal Preloader Boot Sequence */}
      <Preloader />

      {/* Floating Tactical Mission Control Header */}
      <Header />

      {/* Main Split Viewport */}
      <div className="relative flex-1 flex overflow-hidden">
        {/* Left Section: 3D Topographic Terrain & Weather Engine */}
        <main className="relative flex-1 h-full overflow-hidden">
          <TerrainCanvas />
        </main>

        {/* Right Section: Glassmorphic Telemetry HUD */}
        <TelemetrySidebar />
      </div>

      {/* Bottom Section: Disaster Stress-Test Simulator Console */}
      <DisasterConsole />
    </div>
  );
};

export function App() {
  return (
    <DisasterProvider>
      <MainLayout />
    </DisasterProvider>
  );
}

export default App;
