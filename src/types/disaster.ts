export type ThemeMode = 
  | 'cyber-tactical' 
  | 'infrared-thermal' 
  | 'deep-bioluminescence' 
  | 'clean-scifi-frost';

export type DisasterMode = 
  | 'nominal' 
  | 'flash_flood' 
  | 'landslide' 
  | 'wildfire';

export type ThreatLevel = 'NOMINAL' | 'ELEVATED' | 'HIGH' | 'CRITICAL';

export type SensorType = 'seismic' | 'meteorological' | 'thermal' | 'geotechnical';

export interface SensorNode {
  id: string;
  name: string;
  code: string;
  position: [number, number, number]; // [x, y, z] in 3D terrain space
  elevation: number; // in meters
  type: SensorType;
  status: 'nominal' | 'warning' | 'critical';
  battery: number; // %
  signal: number; // %
  saturation: number; // %
  tilt: number; // degrees
  rainfall: number; // mm/h
  vibration: number; // Richter scale
  temperature: number; // °C
  lastPing: string;
  history: {
    time: string;
    saturation: number;
    tilt: number;
    vibration: number;
    rainfall: number;
  }[];
}

export interface IncidentAlert {
  id: string;
  timestamp: string;
  sensorId: string;
  sensorName: string;
  level: 'INFO' | 'WARNING' | 'CRITICAL';
  title: string;
  message: string;
  parameter: string;
  value: string;
  action: string;
  acknowledged?: boolean;
}

export interface TelemetryPoint {
  time: string;
  rainfall: number;
  vibration: number;
  saturation: number;
  tilt: number;
  temperature: number;
}

export type CameraPreset = 'orbit' | 'ridge' | 'fault' | 'thermal' | 'ortho' | 'custom';
