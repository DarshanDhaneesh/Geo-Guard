import React, { useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { useDisaster } from '../../context/DisasterContext';
import type { SensorNode } from '../../types/disaster';

interface BeaconProps {
  sensor: SensorNode;
  isSelected: boolean;
  onSelect: (id: string) => void;
}

const SingleBeacon: React.FC<BeaconProps> = ({ sensor, isSelected, onSelect }) => {
  const { theme } = useDisaster();
  const [hovered, setHovered] = useState(false);
  const coreRef = useRef<THREE.Mesh>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);

  // Status-based color mapping
  const statusColor = sensor.status === 'critical' 
    ? '#EF4444' 
    : sensor.status === 'warning' 
    ? '#F59E0B' 
    : theme === 'cyber-tactical' 
    ? '#10B981' 
    : theme === 'deep-bioluminescence' 
    ? '#22D3EE' 
    : '#0284C7';

  // Animation frame: spin core & pulse radar rings
  useFrame((state) => {
    const time = state.clock.getElapsedTime();

    if (coreRef.current) {
      coreRef.current.rotation.y = time * 2;
      coreRef.current.rotation.x = Math.sin(time * 1.5) * 0.5;
      coreRef.current.position.y = sensor.position[1] + 1.2 + Math.sin(time * 3 + sensor.elevation) * 0.15;
    }

    // Radar ring 1 pulse
    if (ring1Ref.current) {
      const ringTime1 = (time * 1.4 + (sensor.elevation % 2)) % 2.0;
      const progress1 = ringTime1 / 2.0;
      const scale1 = 0.4 + progress1 * 3.2;
      ring1Ref.current.scale.set(scale1, scale1, 1);
      const ringMat1 = ring1Ref.current.material as THREE.MeshBasicMaterial;
      if (ringMat1) {
        ringMat1.opacity = (1 - progress1) * 0.7;
      }
    }

    // Radar ring 2 offset pulse
    if (ring2Ref.current) {
      const ringTime2 = (time * 1.4 + (sensor.elevation % 2) + 1.0) % 2.0;
      const progress2 = ringTime2 / 2.0;
      const scale2 = 0.4 + progress2 * 3.2;
      ring2Ref.current.scale.set(scale2, scale2, 1);
      const ringMat2 = ring2Ref.current.material as THREE.MeshBasicMaterial;
      if (ringMat2) {
        ringMat2.opacity = (1 - progress2) * 0.7;
      }
    }
  });

  return (
    <group position={[sensor.position[0], 0, sensor.position[2]]}>
      {/* Expanding Radar Wave Rings on ground */}
      <mesh
        ref={ring1Ref}
        position={[0, sensor.position[1] + 0.05, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <ringGeometry args={[0.8, 0.95, 32]} />
        <meshBasicMaterial
          color={statusColor}
          transparent
          opacity={0.6}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>

      <mesh
        ref={ring2Ref}
        position={[0, sensor.position[1] + 0.05, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <ringGeometry args={[0.8, 0.95, 32]} />
        <meshBasicMaterial
          color={statusColor}
          transparent
          opacity={0.6}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>

      {/* Vertical Holographic Spire Beam */}
      <mesh position={[0, sensor.position[1] + 0.6, 0]}>
        <cylinderGeometry args={[0.04, 0.08, 1.2, 8]} />
        <meshStandardMaterial
          color={statusColor}
          emissive={statusColor}
          emissiveIntensity={hovered || isSelected ? 2.5 : 1.0}
          transparent
          opacity={0.8}
        />
      </mesh>

      {/* Floating Interactive Core Diamond */}
      <mesh
        ref={coreRef}
        position={[0, sensor.position[1] + 1.2, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(sensor.id);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHovered(false);
          document.body.style.cursor = 'auto';
        }}
      >
        <octahedronGeometry args={[hovered || isSelected ? 0.45 : 0.32, 0]} />
        <meshStandardMaterial
          color={statusColor}
          emissive={statusColor}
          emissiveIntensity={hovered || isSelected ? 3.0 : 1.6}
          roughness={0.1}
          metalness={0.9}
        />
      </mesh>

      {/* Floating 3D HTML Badge / Tooltip */}
      <Html
        position={[0, sensor.position[1] + 2.0, 0]}
        center
        distanceFactor={28}
        zIndexRange={[100, 0]}
      >
        <div
          onClick={(e) => {
            e.stopPropagation();
            onSelect(sensor.id);
          }}
          className={`cursor-pointer transition-all duration-200 select-none ${
            isSelected
              ? 'scale-110 ring-2 ring-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.7)]'
              : hovered
              ? 'scale-105'
              : 'scale-90 opacity-85 hover:opacity-100'
          }`}
        >
          <div
            className={`px-2 py-1 rounded-md text-[10px] font-mono-tactical font-semibold flex items-center gap-1.5 shadow-lg backdrop-blur-md border ${
              sensor.status === 'critical'
                ? 'bg-red-950/80 border-red-500 text-red-200'
                : sensor.status === 'warning'
                ? 'bg-amber-950/80 border-amber-500 text-amber-200'
                : 'bg-slate-950/80 border-slate-700 text-slate-200'
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                sensor.status === 'critical'
                  ? 'bg-red-400 animate-ping'
                  : sensor.status === 'warning'
                  ? 'bg-amber-400 animate-pulse'
                  : 'bg-emerald-400'
              }`}
            />
            <span>{sensor.code}</span>
            <span className="text-[9px] opacity-70">({sensor.elevation}m)</span>
          </div>
        </div>
      </Html>
    </group>
  );
};

export const SensorBeacons: React.FC = () => {
  const { sensors, selectedSensor, focusSensor } = useDisaster();

  return (
    <group>
      {sensors.map((sensor) => (
        <SingleBeacon
          key={sensor.id}
          sensor={sensor}
          isSelected={selectedSensor?.id === sensor.id}
          onSelect={focusSensor}
        />
      ))}
    </group>
  );
};
