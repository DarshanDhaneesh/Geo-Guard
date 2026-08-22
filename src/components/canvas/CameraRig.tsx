import React, { useRef, useEffect } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { useDisaster } from '../../context/DisasterContext';

export const CameraRig: React.FC = () => {
  const { cameraTargetPos, cameraLookAt, shakeIntensity } = useDisaster();
  const { camera } = useThree();
  const controlsRef = useRef<OrbitControlsImpl>(null);

  const targetPosVec = useRef(new THREE.Vector3(...cameraTargetPos));
  const targetLookVec = useRef(new THREE.Vector3(...cameraLookAt));

  useEffect(() => {
    targetPosVec.current.set(...cameraTargetPos);
    targetLookVec.current.set(...cameraLookAt);
  }, [cameraTargetPos, cameraLookAt]);

  useFrame((_, delta) => {
    // Smooth camera position interpolation
    camera.position.lerp(targetPosVec.current, Math.min(1, delta * 3.2));

    if (controlsRef.current) {
      controlsRef.current.target.lerp(targetLookVec.current, Math.min(1, delta * 3.5));
      controlsRef.current.update();
    }

    // Apply 3D seismic camera shake jitter
    if (shakeIntensity > 0.01) {
      const jitterX = (Math.random() - 0.5) * shakeIntensity * 1.6;
      const jitterY = (Math.random() - 0.5) * shakeIntensity * 1.2;
      const jitterZ = (Math.random() - 0.5) * shakeIntensity * 1.6;
      camera.position.x += jitterX;
      camera.position.y += jitterY;
      camera.position.z += jitterZ;
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      enableDamping
      dampingFactor={0.06}
      maxPolarAngle={Math.PI / 2.05} // Prevent going below terrain ground
      minDistance={6}
      maxDistance={75}
    />
  );
};
