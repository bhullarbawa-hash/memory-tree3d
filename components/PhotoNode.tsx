import React, { useRef, useMemo, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Image } from '@react-three/drei';
import * as THREE from 'three';

interface PhotoNodeProps {
  url: string;
  position: [number, number, number]; // This is now the TARGET position
  rotation: [number, number, number]; // This is now the TARGET rotation
  scale?: number;
}

export const PhotoNode: React.FC<PhotoNodeProps> = ({ url, position, rotation, scale = 1 }) => {
  const groupRef = useRef<THREE.Group>(null);
  const [hovered, setHover] = useState(false);

  // Random phase for independent floating
  const randomPhase = useMemo(() => Math.random() * Math.PI * 2, []);
  
  // Vectors for interpolation to avoid creating new objects every frame
  const targetPosVec = useMemo(() => new THREE.Vector3(), []);
  const targetRotEuler = useMemo(() => new THREE.Euler(), []);
  const currentPos = useRef(new THREE.Vector3(position[0], position[1], position[2]));
  const currentRot = useRef(new THREE.Euler(rotation[0], rotation[1], rotation[2]));

  useFrame((state, delta) => {
    if (groupRef.current) {
      // 1. Update targets
      targetPosVec.set(...position);
      
      // 2. Interpolate base position (Smooth transition between Tree and Explode)
      // Using a simple lerp logic manually for full control
      currentPos.current.lerp(targetPosVec, 2.5 * delta);
      
      // 3. Add Floating Motion (Time-based sine wave)
      const t = state.clock.getElapsedTime() + randomPhase;
      const floatY = Math.sin(t * 1.5) * 0.08;
      const floatRotZ = Math.sin(t * 1) * 0.03;

      // Apply calculated position + float
      groupRef.current.position.copy(currentPos.current);
      groupRef.current.position.y += floatY;

      // 4. Interpolate Rotation
      // Simple approach: Lerp the Euler values (approximation is fine for this)
      currentRot.current.x = THREE.MathUtils.lerp(currentRot.current.x, rotation[0], 2.5 * delta);
      currentRot.current.y = THREE.MathUtils.lerp(currentRot.current.y, rotation[1], 2.5 * delta);
      currentRot.current.z = THREE.MathUtils.lerp(currentRot.current.z, rotation[2], 2.5 * delta);

      groupRef.current.rotation.x = currentRot.current.x;
      groupRef.current.rotation.y = currentRot.current.y;
      groupRef.current.rotation.z = currentRot.current.z + floatRotZ;
    }
  });

  return (
    <group 
      ref={groupRef} 
      onPointerOver={() => setHover(true)}
      onPointerOut={() => setHover(false)}
    >
      {/* Decorative Border/Frame */}
      <mesh position={[0, 0, -0.01]}>
        <planeGeometry args={[1.1 * scale, 1.4 * scale]} />
        <meshStandardMaterial 
          color={hovered ? "#ffddaa" : "#fefefe"} 
          roughness={0.2} 
          metalness={0.5}
        />
      </mesh>

      {/* The Photo */}
      <Image 
        url={url} 
        transparent 
        scale={[1 * scale, 1.3 * scale]}
        side={THREE.DoubleSide}
        toneMapped={false}
      />
    </group>
  );
};