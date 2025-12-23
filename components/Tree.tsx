import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { PhotoNode } from './PhotoNode';
import { PhotoData } from '../types';
import * as THREE from 'three';

interface TreeProps {
  photos: PhotoData[];
  isExploded: boolean;
}

// Sub-component for the lush tree particles
const TreeFoliage: React.FC<{ isExploded: boolean }> = ({ isExploded }) => {
  const count = 2500; // Number of particles for lushness
  const mesh = useRef<THREE.Points>(null);
  
  const { initialPositions, explodedPositions, colors } = useMemo(() => {
    const initPos = new Float32Array(count * 3);
    const explodePos = new Float32Array(count * 3);
    const cols = new Float32Array(count * 3);
    const colorPalette = [
      new THREE.Color("#0f5f34"), // Deep Pine Green
      new THREE.Color("#1a472a"), // Dark Green
      new THREE.Color("#2d8a4e"), // Leaf Green
      new THREE.Color("#d4af37"), // Gold (Ornament dust)
    ];

    for (let i = 0; i < count; i++) {
      // --- Tree Shape (Cone) ---
      // Height: 7 units (-3.5 to 3.5)
      // Base Radius: ~2.8
      const y = (Math.random() - 0.5) * 7; 
      const normalizedH = (y + 3.5) / 7; // 0 at bottom, 1 at top
      
      // Cone radius at this height + random jitter for volume
      const coneRadius = 2.8 * (1 - normalizedH) + (Math.random() * 0.5);
      const angle = Math.random() * Math.PI * 2;
      const r = Math.sqrt(Math.random()) * coneRadius; // Uniform distribution in disc slice

      initPos[i * 3] = r * Math.cos(angle);
      initPos[i * 3 + 1] = y;
      initPos[i * 3 + 2] = r * Math.sin(angle);

      // --- Exploded Shape (Sphere/Chaos) ---
      const explodeR = 8 + Math.random() * 6;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      
      explodePos[i * 3] = explodeR * Math.sin(phi) * Math.cos(theta);
      explodePos[i * 3 + 1] = explodeR * Math.sin(phi) * Math.sin(theta);
      explodePos[i * 3 + 2] = explodeR * Math.cos(phi);

      // --- Color ---
      // Mostly green, 10% gold
      const colorRef = Math.random() > 0.9 ? colorPalette[3] : colorPalette[Math.floor(Math.random() * 3)];
      cols[i * 3] = colorRef.r;
      cols[i * 3 + 1] = colorRef.g;
      cols[i * 3 + 2] = colorRef.b;
    }

    return { 
      initialPositions: initPos, 
      explodedPositions: explodePos, 
      colors: cols 
    };
  }, [count]);

  // Temp vectors for interpolation
  const currentPositions = useRef(new Float32Array(initialPositions));

  useFrame((state, delta) => {
    if (mesh.current) {
      const positions = mesh.current.geometry.attributes.position.array as Float32Array;
      const lerpFactor = 3 * delta; // Speed of transition

      for (let i = 0; i < count; i++) {
        const idx = i * 3;
        const targetX = isExploded ? explodedPositions[idx] : initialPositions[idx];
        const targetY = isExploded ? explodedPositions[idx + 1] : initialPositions[idx + 1];
        const targetZ = isExploded ? explodedPositions[idx + 2] : initialPositions[idx + 2];

        // Lerp
        positions[idx] += (targetX - positions[idx]) * lerpFactor;
        positions[idx + 1] += (targetY - positions[idx + 1]) * lerpFactor;
        positions[idx + 2] += (targetZ - positions[idx + 2]) * lerpFactor;

        // Add subtle twinkle/movement
        if (!isExploded) {
           positions[idx + 1] += Math.sin(state.clock.elapsedTime + i) * 0.002;
        }
      }
      mesh.current.geometry.attributes.position.needsUpdate = true;
      
      // Rotate the whole tree slightly when intact
      if (!isExploded) {
         mesh.current.rotation.y += 0.001;
      }
    }
  });

  return (
    <points ref={mesh}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={new Float32Array(initialPositions)} // Initialize buffer
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-color"
          count={count}
          array={colors}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.12}
        vertexColors
        transparent
        opacity={0.8}
        sizeAttenuation
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
};

export const Tree: React.FC<TreeProps> = ({ photos, isExploded }) => {
  // If no photos, use placeholders to show the structure
  const displayPhotos = useMemo(() => {
    if (photos.length > 0) return photos;
    
    // Generate placeholders if empty
    return Array.from({ length: 15 }).map((_, i) => ({
      id: `placeholder-${i}`,
      url: `https://picsum.photos/seed/${i + 123}/300/400`,
    }));
  }, [photos]);

  const nodes = useMemo(() => {
    const count = displayPhotos.length;
    // Tree dimensions
    const height = 7;
    const baseRadius = 2.5;
    const verticalSpread = height / count;
    const phi = Math.PI * (3 - Math.sqrt(5)); 

    return displayPhotos.map((photo, i) => {
      // --- TREE MODE CALCULATIONS ---
      const y = -height / 2 + (i * verticalSpread); 
      const normalizedH = (y + height/2) / height;
      const radius = baseRadius * (1 - normalizedH * 0.9);
      const angle = i * phi * 5;
      
      const treeX = radius * Math.cos(angle);
      const treeZ = radius * Math.sin(angle);

      // Rotation to face outwards
      const treeRotY = -angle + Math.PI / 2;
      const treeRotX = -0.15; 

      // --- EXPLODED MODE CALCULATIONS ---
      // Distribute randomly in a larger sphere
      const theta = Math.random() * Math.PI * 2;
      const phiRand = Math.acos((Math.random() * 2) - 1);
      const explodeRadius = 6 + Math.random() * 4; // Between 6 and 10 radius

      const explodeX = explodeRadius * Math.sin(phiRand) * Math.cos(theta);
      const explodeY = explodeRadius * Math.sin(phiRand) * Math.sin(theta);
      const explodeZ = explodeRadius * Math.cos(phiRand);

      // Random rotation for exploded pieces
      const explodeRotX = Math.random() * Math.PI;
      const explodeRotY = Math.random() * Math.PI;
      const explodeRotZ = Math.random() * Math.PI;

      return {
        id: photo.id,
        url: photo.url,
        // Tree Config
        treePos: [treeX, y, treeZ] as [number, number, number],
        treeRot: [treeRotX, treeRotY, 0] as [number, number, number],
        // Explode Config
        explodePos: [explodeX, explodeY, explodeZ] as [number, number, number],
        explodeRot: [explodeRotX, explodeRotY, explodeRotZ] as [number, number, number],
      };
    });
  }, [displayPhotos]);

  return (
    <group position={[0, -0.5, 0]}>
       {/* Central Trunk */}
       <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[0.1, 0.4, 7, 8]} />
        <meshStandardMaterial color="#3d2817" roughness={0.9} />
      </mesh>

      {/* New Foliage Particles */}
      <TreeFoliage isExploded={isExploded} />

      {nodes.map((node) => (
        <PhotoNode
          key={node.id}
          url={node.url}
          position={isExploded ? node.explodePos : node.treePos}
          rotation={isExploded ? node.explodeRot : node.treeRot}
          scale={0.8}
        />
      ))}
      
      {/* Star on top */}
      <mesh position={[0, 3.8, 0]}>
        <octahedronGeometry args={[0.3, 0]} />
        <meshStandardMaterial color="#FFD700" emissive="#FFD700" emissiveIntensity={2} />
      </mesh>
    </group>
  );
};