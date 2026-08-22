import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import type { 
  ThemeMode, 
  DisasterMode, 
  ThreatLevel, 
  SensorNode, 
  IncidentAlert, 
  TelemetryPoint, 
  CameraPreset 
} from '../types/disaster';
import { useSoundFX } from '../hooks/useSoundFX';

// Initial Tactical Sensor Array placed across the 3D mountain terrain
const INITIAL_SENSORS: SensorNode[] = [
  {
    id: 'SN-01',
    name: 'Sector Alpha High Ridge',
    code: 'SAR-101',
    position: [-12, 5.2, -8],
    elevation: 2150,
    type: 'geotechnical',
    status: 'nominal',
    battery: 98,
    signal: 94,
    saturation: 24,
    tilt: 1.2,
    rainfall: 4.5,
    vibration: 0.2,
    temperature: 14.2,
    lastPing: 'Just now',
    history: []
  },
  {
    id: 'SN-02',
    name: 'Fault Fissure Beta',
    code: 'FFB-202',
    position: [6, 2.1, -4],
    elevation: 1420,
    type: 'seismic',
    status: 'nominal',
    battery: 89,
    signal: 91,
    saturation: 32,
    tilt: 2.1,
    rainfall: 5.0,
    vibration: 0.4,
    temperature: 18.5,
    lastPing: '2s ago',
    history: []
  },
  {
    id: 'SN-03',
    name: 'Gorge Delta Basin',
    code: 'GDB-303',
    position: [-4, 0.4, 10],
    elevation: 620,
    type: 'meteorological',
    status: 'nominal',
    battery: 95,
    signal: 97,
    saturation: 45,
    tilt: 0.5,
    rainfall: 6.2,
    vibration: 0.1,
    temperature: 22.1,
    lastPing: '1s ago',
    history: []
  },
  {
    id: 'SN-04',
    name: 'Thermal Ridge Summit',
    code: 'TRS-404',
    position: [14, 6.4, 6],
    elevation: 2680,
    type: 'thermal',
    status: 'nominal',
    battery: 84,
    signal: 88,
    saturation: 12,
    tilt: 1.8,
    rainfall: 1.0,
    vibration: 0.3,
    temperature: 24.8,
    lastPing: 'Just now',
    history: []
  },
  {
    id: 'SN-05',
    name: 'Riverbed West Outflow',
    code: 'RWO-505',
    position: [-16, 0.2, 4],
    elevation: 480,
    type: 'meteorological',
    status: 'nominal',
    battery: 92,
    signal: 95,
    saturation: 48,
    tilt: 0.8,
    rainfall: 7.1,
    vibration: 0.1,
    temperature: 20.4,
    lastPing: '3s ago',
    history: []
  },
  {
    id: 'SN-06',
    name: 'Sub-Surface Caldera 06',
    code: 'SSC-606',
    position: [0, 3.8, -12],
    elevation: 1890,
    type: 'seismic',
    status: 'nominal',
    battery: 78,
    signal: 82,
    saturation: 28,
    tilt: 3.4,
    rainfall: 3.2,
    vibration: 0.5,
    temperature: 31.0,
    lastPing: '1s ago',
    history: []
  },
  {
    id: 'SN-07',
    name: 'East Escarpment Watch',
    code: 'EEW-707',
    position: [18, 3.5, -10],
    elevation: 1650,
    type: 'geotechnical',
    status: 'nominal',
    battery: 91,
    signal: 86,
    saturation: 22,
    tilt: 2.8,
    rainfall: 4.0,
    vibration: 0.2,
    temperature: 16.8,
    lastPing: 'Just now',
    history: []
  },
  {
    id: 'SN-08',
    name: 'Pine Plateau Outpost',
    code: 'PPO-808',
    position: [-8, 2.8, -16],
    elevation: 1720,
    type: 'thermal',
    status: 'nominal',
    battery: 96,
    signal: 92,
    saturation: 19,
    tilt: 1.0,
    rainfall: 2.5,
    vibration: 0.1,
    temperature: 21.0,
    lastPing: '4s ago',
    history: []
  }
];

interface DisasterContextType {
  // Themes & Modes
  theme: ThemeMode;
  setTheme: (t: ThemeMode) => void;
  disasterMode: DisasterMode;
  setDisasterMode: (m: DisasterMode) => void;
  threatLevel: ThreatLevel;

  // Real-time disaster parameters
  rainfallRate: number; // mm/h
  setRainfallRate: (v: number) => void;
  seismicRichter: number; // Richter scale 0-10
  setSeismicRichter: (v: number) => void;
  slopeTilt: number; // degrees 0-20
  setSlopeTilt: (v: number) => void;
  soilSaturation: number; // %
  setSoilSaturation: (v: number) => void;
  temperature: number; // °C
  setTemperature: (v: number) => void;
  windSpeed: number; // km/h
  windDirection: number; // deg

  // Sensor Network
  sensors: SensorNode[];
  selectedSensor: SensorNode | null;
  setSelectedSensor: (s: SensorNode | null) => void;
  focusSensor: (sensorId: string) => void;

  // Camera lerp targets
  cameraPreset: CameraPreset;
  setCameraPreset: (p: CameraPreset) => void;
  cameraTargetPos: [number, number, number];
  cameraLookAt: [number, number, number];

  // Dynamic Incident Alerts & Telemetry Chart
  alerts: IncidentAlert[];
  telemetryHistory: TelemetryPoint[];
  acknowledgeAlert: (id: string) => void;
  clearAlerts: () => void;

  // FX state
  lightningTrigger: number;
  shakeIntensity: number;
  triggerLightning: () => void;
  triggerEarthquakeJitter: (amplitude?: number) => void;

  // Preloader
  isPreloaderActive: boolean;
  setIsPreloaderActive: (active: boolean) => void;

  // Sound Engine
  soundFX: ReturnType<typeof useSoundFX>;

  // Scenario Triggers
  triggerScenario: (mode: DisasterMode) => void;
  resetToNominal: () => void;
}

const DisasterContext = createContext<DisasterContextType | null>(null);

export const DisasterProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const soundFX = useSoundFX();

  // Core State
  const [theme, setThemeState] = useState<ThemeMode>('cyber-tactical');
  const [disasterMode, setDisasterModeState] = useState<DisasterMode>('nominal');
  const [isPreloaderActive, setIsPreloaderActive] = useState<boolean>(true);

  // Manual Sliders & Telemetry Values
  const [rainfallRate, setRainfallRate] = useState<number>(12); // mm/h
  const [seismicRichter, setSeismicRichter] = useState<number>(0.4); // 0-10
  const [slopeTilt, setSlopeTilt] = useState<number>(1.8); // 0-20 deg
  const [soilSaturation, setSoilSaturation] = useState<number>(34); // %
  const [temperature, setTemperature] = useState<number>(21.5); // °C
  const [windSpeed, setWindSpeed] = useState<number>(18); // km/h
  const [windDirection, setWindDirection] = useState<number>(210); // deg

  // Sensor state
  const [sensors, setSensors] = useState<SensorNode[]>(INITIAL_SENSORS);
  const [selectedSensor, setSelectedSensor] = useState<SensorNode | null>(null);

  // Camera targets
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('orbit');
  const [cameraTargetPos, setCameraTargetPos] = useState<[number, number, number]>([35, 25, 35]);
  const [cameraLookAt, setCameraLookAt] = useState<[number, number, number]>([0, 0, 0]);

  // Alerts & Telemetry
  const [alerts, setAlerts] = useState<IncidentAlert[]>([
    {
      id: 'ALT-1001',
      timestamp: new Date().toLocaleTimeString(),
      sensorId: 'SAR-101',
      sensorName: 'Sector Alpha High Ridge',
      level: 'INFO',
      title: 'TELEMETRY SYNC ESTABLISHED',
      message: 'Sub-orbital optical satellite link synchronized with mesh network.',
      parameter: 'Link Quality',
      value: '99.4%',
      action: 'Standing by for telemetry ingestion'
    }
  ]);

  const [telemetryHistory, setTelemetryHistory] = useState<TelemetryPoint[]>([]);

  // FX Triggers
  const [lightningTrigger, setLightningTrigger] = useState<number>(0);
  const [shakeIntensity, setShakeIntensity] = useState<number>(0);

  // Apply theme to document element
  const setTheme = useCallback((newTheme: ThemeMode) => {
    setThemeState(newTheme);
    document.documentElement.setAttribute('data-theme', newTheme);
    soundFX.playThemeChime(newTheme !== 'cyber-tactical');
  }, [soundFX]);

  // Calculate Threat Level dynamically
  const threatLevel: ThreatLevel = useMemo(() => {
    if (rainfallRate > 140 || seismicRichter > 6.5 || slopeTilt > 12.0 || temperature > 48) {
      return 'CRITICAL';
    }
    if (rainfallRate > 75 || seismicRichter > 4.2 || slopeTilt > 6.5 || soilSaturation > 75 || temperature > 38) {
      return 'HIGH';
    }
    if (rainfallRate > 35 || seismicRichter > 2.0 || slopeTilt > 3.5 || soilSaturation > 55 || temperature > 28) {
      return 'ELEVATED';
    }
    return 'NOMINAL';
  }, [rainfallRate, seismicRichter, slopeTilt, soilSaturation, temperature]);

  // Sync Alarm Sound with Threat Level
  useEffect(() => {
    soundFX.setAlarmActive(threatLevel === 'CRITICAL');
  }, [threatLevel, soundFX]);

  // Sync Rain audio with rain rate
  useEffect(() => {
    soundFX.setRainIntensity(rainfallRate);
  }, [rainfallRate, soundFX]);

  // Lightning Trigger helper
  const triggerLightning = useCallback(() => {
    setLightningTrigger(Date.now());
    soundFX.playThunder(Math.min(1.5, rainfallRate / 80 + 0.5));
  }, [rainfallRate, soundFX]);

  // Camera Shake / Tremor helper
  const triggerEarthquakeJitter = useCallback((amplitude = 0.8) => {
    setShakeIntensity(amplitude);
    soundFX.playSeismicPulse(seismicRichter);
    // Exponential decay of shake
    let currentShake = amplitude;
    const interval = setInterval(() => {
      currentShake *= 0.82;
      if (currentShake < 0.02) {
        setShakeIntensity(0);
        clearInterval(interval);
      } else {
        setShakeIntensity(currentShake);
      }
    }, 45);
  }, [seismicRichter, soundFX]);

  // Switch camera presets
  const handleSetCameraPreset = useCallback((preset: CameraPreset) => {
    setCameraPreset(preset);
    soundFX.playBlip(1200, 'triangle');
    switch (preset) {
      case 'orbit':
        setCameraTargetPos([35, 25, 35]);
        setCameraLookAt([0, 0, 0]);
        break;
      case 'ridge':
        setCameraTargetPos([-12, 10, -2]);
        setCameraLookAt([-12, 5.2, -8]);
        break;
      case 'fault':
        setCameraTargetPos([12, 6, 2]);
        setCameraLookAt([6, 2.1, -4]);
        break;
      case 'thermal':
        setCameraTargetPos([20, 12, 14]);
        setCameraLookAt([14, 6.4, 6]);
        break;
      case 'ortho':
        setCameraTargetPos([0, 52, 0.1]);
        setCameraLookAt([0, 0, 0]);
        break;
      default:
        break;
    }
  }, [soundFX]);

  // Focus on a specific 3D Sensor Node
  const focusSensor = useCallback((sensorId: string) => {
    const sensor = sensors.find(s => s.id === sensorId || s.code === sensorId);
    if (!sensor) return;

    setSelectedSensor(sensor);
    setCameraPreset('custom');
    soundFX.playSweep('open');

    // Position camera slightly offset and looking at the beacon
    const [sx, sy, sz] = sensor.position;
    setCameraTargetPos([sx + 8, sy + 6, sz + 8]);
    setCameraLookAt([sx, sy, sz]);
  }, [sensors, soundFX]);

  // Scenario Presets
  const triggerScenario = useCallback((mode: DisasterMode) => {
    setDisasterModeState(mode);
    soundFX.playThemeChime(mode !== 'nominal');

    if (mode === 'nominal') {
      setRainfallRate(8);
      setSeismicRichter(0.3);
      setSlopeTilt(1.2);
      setSoilSaturation(32);
      setTemperature(20.5);
      setWindSpeed(14);
      setCameraPreset('orbit');
      setCameraTargetPos([35, 25, 35]);
      setCameraLookAt([0, 0, 0]);
    } else if (mode === 'flash_flood') {
      setRainfallRate(175);
      setSeismicRichter(1.1);
      setSlopeTilt(4.8);
      setSoilSaturation(94);
      setTemperature(17.2);
      setWindSpeed(76);
      setWindDirection(240);
      triggerLightning();
      // Add incident alert
      setAlerts(prev => [
        {
          id: `ALT-${Date.now().toString().slice(-4)}`,
          timestamp: new Date().toLocaleTimeString(),
          sensorId: 'GDB-303',
          sensorName: 'Gorge Delta Basin',
          level: 'CRITICAL',
          title: 'CATEGORY 5 MONSOON TORRENT DETECTED',
          message: 'Precipitation exceeding 175 mm/h. High flash flood probability in low basins.',
          parameter: 'Rainfall Rate',
          value: '175.0 mm/h',
          action: 'Issue automated siren & divert watershed sluices'
        },
        ...prev
      ]);
    } else if (mode === 'landslide') {
      setRainfallRate(42);
      setSeismicRichter(7.6);
      setSlopeTilt(16.5);
      setSoilSaturation(82);
      setTemperature(19.8);
      setWindSpeed(32);
      triggerEarthquakeJitter(1.4);
      setAlerts(prev => [
        {
          id: `ALT-${Date.now().toString().slice(-4)}`,
          timestamp: new Date().toLocaleTimeString(),
          sensorId: 'FFB-202',
          sensorName: 'Fault Fissure Beta',
          level: 'CRITICAL',
          title: 'MAJOR SEISMIC DISPLACEMENT DETECTED',
          message: 'Magnitude 7.6 Richter slip detected along active rift zone. Severe slope shear.',
          parameter: 'Richter PPV',
          value: '7.6 M_w',
          action: 'Trigger emergency geofence lock & dispatch rescue drones'
        },
        ...prev
      ]);
    } else if (mode === 'wildfire') {
      setRainfallRate(0);
      setSeismicRichter(0.2);
      setSlopeTilt(2.1);
      setSoilSaturation(8);
      setTemperature(52.4);
      setWindSpeed(58);
      setWindDirection(60);
      setAlerts(prev => [
        {
          id: `ALT-${Date.now().toString().slice(-4)}`,
          timestamp: new Date().toLocaleTimeString(),
          sensorId: 'TRS-404',
          sensorName: 'Thermal Ridge Summit',
          level: 'CRITICAL',
          title: 'EXTREME THERMAL ANOMALY & FIREFRONT',
          message: 'Surface temperature exceeded 52.4°C with dry gale winds. Ember storm active.',
          parameter: 'Thermal IR Index',
          value: '52.4 °C',
          action: 'Deploy aerial retardant drops along Ridge Sector 4'
        },
        ...prev
      ]);
    }
  }, [soundFX, triggerLightning, triggerEarthquakeJitter]);

  const resetToNominal = useCallback(() => {
    triggerScenario('nominal');
  }, [triggerScenario]);

  // Periodic random weather lightning during storm mode
  useEffect(() => {
    if (disasterMode === 'flash_flood' || rainfallRate > 90) {
      const interval = setInterval(() => {
        if (Math.random() > 0.45) {
          triggerLightning();
        }
      }, 4800);
      return () => clearInterval(interval);
    }
  }, [disasterMode, rainfallRate, triggerLightning]);

  // Periodic subtle tremor during landslide mode
  useEffect(() => {
    if (disasterMode === 'landslide' || seismicRichter > 5.0) {
      const interval = setInterval(() => {
        triggerEarthquakeJitter(Math.min(1.2, seismicRichter * 0.15));
      }, 5500);
      return () => clearInterval(interval);
    }
  }, [disasterMode, seismicRichter, triggerEarthquakeJitter]);

  // Telemetry stream generator (updates every 1.5 seconds)
  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();
      const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

      // Calculate dynamic sensor variance
      setSensors(prev => prev.map(sensor => {
        const jitter = (Math.random() - 0.5);
        let status: 'nominal' | 'warning' | 'critical' = 'nominal';
        
        const currentRain = Math.max(0, rainfallRate + jitter * 6);
        const currentVib = Math.max(0, seismicRichter + jitter * 0.4);
        const currentTilt = Math.max(0, slopeTilt + (sensor.elevation > 1500 ? jitter * 1.2 : jitter * 0.3));
        const currentSat = Math.min(100, Math.max(0, soilSaturation + jitter * 4));
        const currentTemp = temperature + jitter * 1.5;

        if (currentRain > 120 || currentVib > 6.0 || currentTilt > 10.0 || currentTemp > 45) {
          status = 'critical';
        } else if (currentRain > 60 || currentVib > 3.5 || currentTilt > 5.0 || currentSat > 70 || currentTemp > 35) {
          status = 'warning';
        }

        return {
          ...sensor,
          rainfall: Number(currentRain.toFixed(1)),
          vibration: Number(currentVib.toFixed(2)),
          tilt: Number(currentTilt.toFixed(2)),
          saturation: Math.round(currentSat),
          temperature: Number(currentTemp.toFixed(1)),
          status,
          battery: Math.max(15, sensor.battery - (Math.random() > 0.95 ? 1 : 0)),
          signal: Math.min(100, Math.max(70, Math.round(sensor.signal + (Math.random() - 0.5) * 4))),
          lastPing: 'Just now'
        };
      }));

      // Append point to live telemetry stream
      setTelemetryHistory(prev => {
        const newPoint: TelemetryPoint = {
          time: timeStr,
          rainfall: Number(rainfallRate.toFixed(1)),
          vibration: Number(seismicRichter.toFixed(2)),
          saturation: Math.round(soilSaturation),
          tilt: Number(slopeTilt.toFixed(2)),
          temperature: Number(temperature.toFixed(1))
        };
        const updated = [...prev, newPoint];
        if (updated.length > 25) {
          return updated.slice(updated.length - 25);
        }
        return updated;
      });
    }, 1500);

    return () => clearInterval(interval);
  }, [rainfallRate, seismicRichter, slopeTilt, soilSaturation, temperature]);

  const acknowledgeAlert = (id: string) => {
    soundFX.playBlip(950, 'sine');
    setAlerts(prev => prev.map(a => a.id === id ? { ...a, acknowledged: true } : a));
  };

  const clearAlerts = () => {
    soundFX.playSweep('close');
    setAlerts([]);
  };

  return (
    <DisasterContext.Provider
      value={{
        theme,
        setTheme,
        disasterMode,
        setDisasterMode: setDisasterModeState,
        threatLevel,
        rainfallRate,
        setRainfallRate,
        seismicRichter,
        setSeismicRichter,
        slopeTilt,
        setSlopeTilt,
        soilSaturation,
        setSoilSaturation,
        temperature,
        setTemperature,
        windSpeed,
        windDirection,
        sensors,
        selectedSensor,
        setSelectedSensor,
        focusSensor,
        cameraPreset,
        setCameraPreset: handleSetCameraPreset,
        cameraTargetPos,
        cameraLookAt,
        alerts,
        telemetryHistory,
        acknowledgeAlert,
        clearAlerts,
        lightningTrigger,
        shakeIntensity,
        triggerLightning,
        triggerEarthquakeJitter,
        isPreloaderActive,
        setIsPreloaderActive,
        soundFX,
        triggerScenario,
        resetToNominal
      }}
    >
      {children}
    </DisasterContext.Provider>
  );
};

export const useDisaster = () => {
  const context = useContext(DisasterContext);
  if (!context) {
    throw new Error('useDisaster must be used within a DisasterProvider');
  }
  return context;
};
