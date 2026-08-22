import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useDisaster } from '../../context/DisasterContext';

// ==========================================
// 1. Instanced Rain System (15,000+ drops)
// ==========================================
const RAIN_COUNT = 15000;
const RainSystem: React.FC = () => {
  const { rainfallRate, windSpeed, windDirection } = useDisaster();
  const rainRef = useRef<THREE.InstancedMesh>(null);
  const splashRef = useRef<THREE.Points>(null);

  // Rain drop positions and velocities
  const rainData = useMemo(() => {
    const data = [];
    for (let i = 0; i < RAIN_COUNT; i++) {
      data.push({
        x: (Math.random() - 0.5) * 55,
        y: Math.random() * 35 + 2,
        z: (Math.random() - 0.5) * 55,
        speed: 28 + Math.random() * 20,
        length: 0.5 + Math.random() * 0.4
      });
    }
    return data;
  }, []);

  // Splash particles
  const splashGeo = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const count = 1200;
    const positions = new Float32Array(count * 3);
    const alphas = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 50;
      positions[i * 3 + 1] = Math.random() * 0.4;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 50;
      alphas[i] = Math.random();
    }
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('alpha', new THREE.BufferAttribute(alphas, 1));
    return geo;
  }, []);

  // Pre-allocated dummy object for matrix calculations
  const dummy = useMemo(() => new THREE.Object3D(), []);

  // Wind vector calculations
  const windAngleRad = (windDirection * Math.PI) / 180;
  const windFactor = (windSpeed / 100) * 12;
  const windX = Math.cos(windAngleRad) * windFactor;
  const windZ = Math.sin(windAngleRad) * windFactor;

  useFrame((_, delta) => {
    if (!rainRef.current) return;

    const visibleCount = Math.floor((rainfallRate / 200) * RAIN_COUNT);

    for (let i = 0; i < RAIN_COUNT; i++) {
      const drop = rainData[i];

      if (i < visibleCount) {
        // Fall down with wind slant
        drop.y -= drop.speed * delta;
        drop.x += windX * delta * 0.3;
        drop.z += windZ * delta * 0.3;

        // Reset if below ground
        if (drop.y < -0.5) {
          drop.y = 35 + Math.random() * 5;
          drop.x = (Math.random() - 0.5) * 55;
          drop.z = (Math.random() - 0.5) * 55;
        }

        dummy.position.set(drop.x, drop.y, drop.z);
        dummy.scale.set(0.04, drop.length, 0.04);
        // Slant raindrop along wind trajectory
        dummy.rotation.set(-windZ * 0.02, 0, windX * 0.02);
        dummy.updateMatrix();
        rainRef.current.setMatrixAt(i, dummy.matrix);
      } else {
        // Hide unused instances
        dummy.scale.set(0, 0, 0);
        dummy.updateMatrix();
        rainRef.current.setMatrixAt(i, dummy.matrix);
      }
    }
    rainRef.current.instanceMatrix.needsUpdate = true;

    // Animate splashes
    if (splashRef.current && visibleCount > 1000) {
      const posAttr = splashRef.current.geometry.attributes.position;
      const count = posAttr.count;
      for (let i = 0; i < count; i++) {
        let y = posAttr.getY(i) + delta * 2.5;
        if (y > 0.8) {
          y = 0.05;
          posAttr.setX(i, (Math.random() - 0.5) * 45);
          posAttr.setZ(i, (Math.random() - 0.5) * 45);
        }
        posAttr.setY(i, y);
      }
      posAttr.needsUpdate = true;
    }
  });

  if (rainfallRate <= 2) return null;

  return (
    <group>
      {/* 15k Rain instances */}
      <instancedMesh
        ref={rainRef}
        args={[undefined, undefined, RAIN_COUNT]}
      >
        <cylinderGeometry args={[0.03, 0.03, 1, 4]} />
        <meshBasicMaterial
          color="#93C5FD"
          transparent
          opacity={0.65}
          depthWrite={false}
        />
      </instancedMesh>

      {/* Ground splash particles */}
      <points ref={splashRef} geometry={splashGeo}>
        <pointsMaterial
          size={0.18}
          color="#BFDBFE"
          transparent
          opacity={0.55}
          depthWrite={false}
        />
      </points>
    </group>
  );
};

// ==========================================
// 2. Wildfire Rising Ember System (2,500 particles)
// ==========================================
const EMBER_COUNT = 2500;
const EmberSystem: React.FC = () => {
  const { disasterMode, temperature, windSpeed } = useDisaster();
  const emberRef = useRef<THREE.Points>(null);

  const { geometry, velocities } = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(EMBER_COUNT * 3);
    const colors = new Float32Array(EMBER_COUNT * 3);
    const vels: { vx: number; vy: number; vz: number; seed: number }[] = [];

    for (let i = 0; i < EMBER_COUNT; i++) {
      // Spawn centered around thermal ridge summit (x: 10, z: 4)
      positions[i * 3] = (Math.random() - 0.5) * 35 + 8;
      positions[i * 3 + 1] = Math.random() * 22;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 35 + 4;

      // Glowing Fire Gradient (Amber -> Crimson -> Gold)
      const r = 1.0;
      const g = Math.random() * 0.65 + 0.15;
      const b = 0.05;
      colors[i * 3] = r;
      colors[i * 3 + 1] = g;
      colors[i * 3 + 2] = b;

      vels.push({
        vx: (Math.random() - 0.5) * 0.8,
        vy: 2.2 + Math.random() * 3.5,
        vz: (Math.random() - 0.5) * 0.8,
        seed: Math.random() * 100
      });
    }

    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return { geometry: geo, velocities: vels };
  }, []);

  useFrame((state, delta) => {
    if (!emberRef.current) return;
    const time = state.clock.getElapsedTime();
    const posAttr = emberRef.current.geometry.attributes.position;
    const count = posAttr.count;

    const activeRatio = disasterMode === 'wildfire' ? 1.0 : Math.min(1.0, Math.max(0, (temperature - 28) / 30));
    const activeCount = Math.floor(count * activeRatio);

    for (let i = 0; i < count; i++) {
      if (i < activeCount) {
        let x = posAttr.getX(i);
        let y = posAttr.getY(i);
        let z = posAttr.getZ(i);
        const v = velocities[i];

        // Rise with heat convection & vortex curl turbulence
        y += v.vy * delta;
        x += (v.vx + Math.sin(time * 3 + v.seed) * 1.5 + (windSpeed / 50)) * delta;
        z += (v.vz + Math.cos(time * 3 + v.seed) * 1.5) * delta;

        if (y > 28) {
          y = 0.5 + Math.random() * 3;
          x = (Math.random() - 0.5) * 32 + 8;
          z = (Math.random() - 0.5) * 32 + 4;
        }

        posAttr.setXYZ(i, x, y, z);
      } else {
        posAttr.setXYZ(i, 0, -100, 0); // hide
      }
    }
    posAttr.needsUpdate = true;
  });

  if (disasterMode !== 'wildfire' && temperature < 30) return null;

  return (
    <points ref={emberRef} geometry={geometry}>
      <pointsMaterial
        size={0.32}
        vertexColors
        transparent
        opacity={0.88}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
};

// ==========================================
// 3. Landslide / Rockfall Dust Particle Emitter
// ==========================================
const ROCK_COUNT = 800;
const RockfallSystem: React.FC = () => {
  const { disasterMode, seismicRichter, slopeTilt } = useDisaster();
  const dustRef = useRef<THREE.Points>(null);

  const { geometry, velocities } = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(ROCK_COUNT * 3);
    const colors = new Float32Array(ROCK_COUNT * 3);
    const vels: { vx: number; vy: number; vz: number }[] = [];

    for (let i = 0; i < ROCK_COUNT; i++) {
      // Emitters along fault line canyon
      positions[i * 3] = -8 + Math.random() * 20;
      positions[i * 3 + 1] = 2.0 + Math.random() * 4.5;
      positions[i * 3 + 2] = -10 + Math.random() * 18;

      // Dust / rock color (earthy ochre / slate)
      const val = 0.4 + Math.random() * 0.4;
      colors[i * 3] = val * 1.1;
      colors[i * 3 + 1] = val * 0.8;
      colors[i * 3 + 2] = val * 0.5;

      vels.push({
        vx: (Math.random() - 0.5) * 3.5,
        vy: -(1.5 + Math.random() * 4.0),
        vz: (Math.random() - 0.5) * 3.5
      });
    }

    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return { geometry: geo, velocities: vels };
  }, []);

  useFrame((_, delta) => {
    if (!dustRef.current) return;
    const posAttr = dustRef.current.geometry.attributes.position;
    const count = posAttr.count;

    const isSeismic = disasterMode === 'landslide' || seismicRichter > 3.0 || slopeTilt > 8.0;
    if (!isSeismic) return;

    for (let i = 0; i < count; i++) {
      let x = posAttr.getX(i);
      let y = posAttr.getY(i);
      let z = posAttr.getZ(i);
      const v = velocities[i];

      // Gravity acceleration down slope
      y += v.vy * delta * (seismicRichter / 3 + 1);
      x += v.vx * delta;
      z += v.vz * delta;

      if (y < 0.2) {
        y = 3.5 + Math.random() * 3;
        x = -8 + Math.random() * 20;
        z = -10 + Math.random() * 18;
      }

      posAttr.setXYZ(i, x, y, z);
    }
    posAttr.needsUpdate = true;
  });

  if (disasterMode !== 'landslide' && seismicRichter < 3.0 && slopeTilt < 8.0) return null;

  return (
    <points ref={dustRef} geometry={geometry}>
      <pointsMaterial
        size={0.4}
        vertexColors
        transparent
        opacity={0.7}
        depthWrite={false}
      />
    </points>
  );
};

// ==========================================
// 4. Ambient Atmospheric Motes & Drifting Clouds
// ==========================================
const MOTE_COUNT = 600;
const AtmosphericMotes: React.FC = () => {
  const { theme } = useDisaster();
  const motesRef = useRef<THREE.Points>(null);

  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(MOTE_COUNT * 3);
    for (let i = 0; i < MOTE_COUNT; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 50;
      positions[i * 3 + 1] = Math.random() * 20 + 1;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 50;
    }
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geo;
  }, []);

  useFrame((state) => {
    if (!motesRef.current) return;
    const time = state.clock.getElapsedTime();
    const posAttr = motesRef.current.geometry.attributes.position;
    for (let i = 0; i < MOTE_COUNT; i++) {
      let y = posAttr.getY(i) + Math.sin(time * 0.6 + i) * 0.015;
      let x = posAttr.getX(i) + Math.cos(time * 0.4 + i) * 0.01;
      posAttr.setY(i, y);
      posAttr.setX(i, x);
    }
    posAttr.needsUpdate = true;
  });

  const moteColor = theme === 'cyber-tactical' 
    ? '#34D399' 
    : theme === 'infrared-thermal' 
    ? '#FBBF24' 
    : theme === 'deep-bioluminescence' 
    ? '#C084FC' 
    : '#7DD3FC';

  return (
    <points ref={motesRef} geometry={geometry}>
      <pointsMaterial
        size={0.16}
        color={moteColor}
        transparent
        opacity={0.45}
        depthWrite={false}
      />
    </points>
  );
};

export const WeatherParticles: React.FC = () => {
  return (
    <group>
      <AtmosphericMotes />
      <RainSystem />
      <EmberSystem />
      <RockfallSystem />
    </group>
  );
};
