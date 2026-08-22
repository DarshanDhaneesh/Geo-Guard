import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useDisaster } from '../../context/DisasterContext';

// Procedural Terrain Height function
export function getTerrainHeight(x: number, z: number): number {
  // Layered noise simulation for realistic mountain topography
  const d = Math.sqrt(x * x + z * z);
  
  // Main mountain ridge
  const ridge1 = Math.sin(x * 0.12 + 1.2) * Math.cos(z * 0.14) * 3.5;
  const ridge2 = Math.cos(x * 0.22 - z * 0.18) * 2.2;
  const peak = Math.exp(-Math.pow((x - 14) / 10, 2) - Math.pow((z - 6) / 10, 2)) * 6.5;
  const highPeak = Math.exp(-Math.pow((x + 12) / 12, 2) - Math.pow((z + 8) / 12, 2)) * 6.0;
  
  // Fault line fissure rift canyon (runs diagonally from x: -5, z: -18 to x: 12, z: 8)
  const faultDist = Math.abs(x * 0.7 - z * 0.8 + 2.0);
  const riftDepression = Math.exp(-Math.pow(faultDist / 2.8, 2)) * 2.8;

  // Valley depression for river basin (near x: -8, z: 8)
  const valley = Math.exp(-Math.pow((x + 6) / 14, 2) - Math.pow((z - 8) / 14, 2)) * -2.5;

  // Fine crags / detail noise
  const detail = Math.sin(x * 0.6) * Math.cos(z * 0.6) * 0.6 + Math.sin(x * 1.2 + z * 1.2) * 0.25;

  let h = ridge1 + ridge2 + peak + highPeak - riftDepression + valley + detail;
  // Soft boundary taper
  if (d > 22) {
    const taper = Math.max(0, 1 - (d - 22) / 8);
    h *= taper;
  }
  return h;
}

export const TopographicTerrain: React.FC = () => {
  const { theme, disasterMode, rainfallRate, seismicRichter } = useDisaster();
  const waterRef = useRef<THREE.Mesh>(null);
  const fissureRef = useRef<THREE.Mesh>(null);
  const wireframeRef = useRef<THREE.LineSegments>(null);

  // Generate displaced terrain geometry and vertex color gradients
  const { geometry, wireGeometry } = useMemo(() => {
    const size = 56;
    const segments = 120;
    const geo = new THREE.PlaneGeometry(size, size, segments, segments);
    geo.rotateX(-Math.PI / 2);

    const pos = geo.attributes.position;
    const colors = new Float32Array(pos.count * 3);

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const y = getTerrainHeight(x, z);
      pos.setY(i, y);

      // Height normalized from -2.5 to 7.5
      const normalizedH = Math.min(Math.max((y + 2.5) / 10, 0), 1);

      // Vertex color assignment based on theme
      if (theme === 'cyber-tactical') {
        // Deep obsidian base -> Slate -> Laser Emerald peaks
        const r = 0.04 + normalizedH * 0.1;
        const g = 0.08 + normalizedH * 0.72;
        const b = 0.16 + normalizedH * 0.45;
        colors[i * 3] = r;
        colors[i * 3 + 1] = g;
        colors[i * 3 + 2] = b;
      } else if (theme === 'infrared-thermal') {
        // FLIR gradient: Dark Violet -> Crimson -> Orange -> White Hot
        let r = 0, g = 0, b = 0;
        if (normalizedH < 0.3) {
          r = 0.2 + normalizedH * 2.0;
          g = 0.05;
          b = 0.4 - normalizedH * 1.0;
        } else if (normalizedH < 0.7) {
          r = 0.95;
          g = (normalizedH - 0.3) * 2.2;
          b = 0.05;
        } else {
          r = 1.0;
          g = 0.88 + (normalizedH - 0.7) * 0.4;
          b = 0.4 + (normalizedH - 0.7) * 2.0;
        }
        colors[i * 3] = r;
        colors[i * 3 + 1] = g;
        colors[i * 3 + 2] = b;
      } else if (theme === 'deep-bioluminescence') {
        // Midnight Navy -> Deep Ultraviolet -> Luminous Cyan
        const r = 0.05 + normalizedH * 0.55;
        const g = 0.08 + normalizedH * 0.75;
        const b = 0.3 + normalizedH * 0.7;
        colors[i * 3] = r;
        colors[i * 3 + 1] = g;
        colors[i * 3 + 2] = b;
      } else {
        // Clean Sci-Fi Frost: Titanium slate -> Crisp snow white
        const val = 0.3 + normalizedH * 0.68;
        colors[i * 3] = val * 0.9;
        colors[i * 3 + 1] = val * 0.95;
        colors[i * 3 + 2] = val * 1.05;
      }
    }

    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.computeVertexNormals();

    // Wireframe for topographic grid lines
    const wire = new THREE.WireframeGeometry(geo);

    return { geometry: geo, wireGeometry: wire };
  }, [theme]);

  // Wireframe line color
  const wireColor = useMemo(() => {
    switch (theme) {
      case 'cyber-tactical': return '#06B6D4';
      case 'infrared-thermal': return '#F97316';
      case 'deep-bioluminescence': return '#A855F7';
      case 'clean-scifi-frost': return '#0284C7';
    }
  }, [theme]);

  // Dynamic Flood Water Level (rises with rainfall and saturation)
  const floodWaterHeight = useMemo(() => {
    if (disasterMode === 'flash_flood') {
      return 0.4 + (rainfallRate / 200) * 1.6;
    }
    return -0.4 + (rainfallRate / 200) * 0.8;
  }, [disasterMode, rainfallRate]);

  // Dynamic Fault Line Glowing Fissure Geometry
  const fissurePoints = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    const steps = 30;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = -10 + t * 24;
      const z = -14 + t * 22;
      const y = getTerrainHeight(x, z) + 0.08;
      pts.push(new THREE.Vector3(x, y, z));
    }
    return new THREE.CatmullRomCurve3(pts);
  }, []);

  const fissureGeo = useMemo(() => {
    return new THREE.TubeGeometry(fissurePoints, 40, 0.28, 8, false);
  }, [fissurePoints]);

  // Animate water ripples and glowing fault line pulsation
  useFrame((state) => {
    const time = state.clock.getElapsedTime();

    // Water level animation
    if (waterRef.current) {
      waterRef.current.position.y = THREE.MathUtils.lerp(
        waterRef.current.position.y,
        floodWaterHeight,
        0.05
      );
      const waterMat = waterRef.current.material as THREE.MeshStandardMaterial;
      if (waterMat) {
        waterMat.opacity = 0.75 + Math.sin(time * 2.5) * 0.08;
      }
    }

    // Fissure magma/laser pulse
    if (fissureRef.current) {
      const fissureMat = fissureRef.current.material as THREE.MeshStandardMaterial;
      if (fissureMat) {
        const isSeismic = disasterMode === 'landslide' || seismicRichter > 3.0;
        const pulseSpeed = isSeismic ? 8 : 2;
        const baseIntensity = isSeismic ? 2.5 + (seismicRichter / 10) * 4.0 : 0.6;
        fissureMat.emissiveIntensity = baseIntensity + Math.sin(time * pulseSpeed) * (isSeismic ? 1.5 : 0.3);
      }
    }
  });

  return (
    <group>
      {/* 3D Topographic Mesh */}
      <mesh geometry={geometry} receiveShadow castShadow>
        <meshStandardMaterial
          vertexColors
          roughness={0.65}
          metalness={0.25}
          flatShading={false}
        />
      </mesh>

      {/* Topographic Contour Wireframe Overlay */}
      <lineSegments ref={wireframeRef} geometry={wireGeometry}>
        <lineBasicMaterial
          color={wireColor}
          transparent
          opacity={theme === 'cyber-tactical' ? 0.16 : 0.12}
          depthWrite={false}
        />
      </lineSegments>

      {/* Dynamic Flood Water Basin Plane */}
      <mesh ref={waterRef} position={[0, -0.4, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[56, 56]} />
        <meshStandardMaterial
          color={theme === 'infrared-thermal' ? '#7F1D1D' : '#0284C7'}
          emissive={theme === 'infrared-thermal' ? '#450A0A' : '#0369A1'}
          emissiveIntensity={0.25}
          roughness={0.1}
          metalness={0.8}
          transparent
          opacity={0.8}
        />
      </mesh>

      {/* Glowing Seismic Fault Line Fracture */}
      <mesh ref={fissureRef} geometry={fissureGeo}>
        <meshStandardMaterial
          color={disasterMode === 'landslide' || seismicRichter > 4.0 ? '#EF4444' : '#F59E0B'}
          emissive={disasterMode === 'landslide' || seismicRichter > 4.0 ? '#EF4444' : '#F59E0B'}
          emissiveIntensity={1.2}
          roughness={0.2}
          metalness={0.5}
        />
      </mesh>
    </group>
  );
};
