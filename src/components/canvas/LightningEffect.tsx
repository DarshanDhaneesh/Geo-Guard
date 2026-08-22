import React, { useRef, useEffect } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useDisaster } from '../../context/DisasterContext';

export const LightningEffect: React.FC = () => {
  const { lightningTrigger } = useDisaster();
  const light1Ref = useRef<THREE.PointLight>(null);
  const light2Ref = useRef<THREE.PointLight>(null);
  const ambientFlashRef = useRef<THREE.AmbientLight>(null);
  const flashIntensityRef = useRef<number>(0);

  useEffect(() => {
    if (lightningTrigger > 0) {
      flashIntensityRef.current = 1.0;
    }
  }, [lightningTrigger]);

  useFrame((_, delta) => {
    if (flashIntensityRef.current > 0) {
      flashIntensityRef.current = Math.max(0, flashIntensityRef.current - delta * 7.5);

      if (light1Ref.current) {
        light1Ref.current.intensity = flashIntensityRef.current * 450;
      }
      if (light2Ref.current) {
        light2Ref.current.intensity = flashIntensityRef.current * 300;
      }
      if (ambientFlashRef.current) {
        ambientFlashRef.current.intensity = flashIntensityRef.current * 4.0;
      }
    } else {
      if (light1Ref.current) light1Ref.current.intensity = 0;
      if (light2Ref.current) light2Ref.current.intensity = 0;
      if (ambientFlashRef.current) ambientFlashRef.current.intensity = 0;
    }
  });

  return (
    <group>
      {/* Dynamic lightning point lights positioned above mountain summits */}
      <pointLight
        ref={light1Ref}
        position={[14, 18, 6]}
        color="#E0F2FE"
        distance={60}
        decay={1.8}
        intensity={0}
      />
      <pointLight
        ref={light2Ref}
        position={[-12, 16, -8]}
        color="#BAE6FD"
        distance={50}
        decay={1.8}
        intensity={0}
      />
      <ambientLight ref={ambientFlashRef} color="#E0F2FE" intensity={0} />
    </group>
  );
};
