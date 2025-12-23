import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sparkles } from '@react-three/drei';
import * as THREE from 'three';

const SnowParticles = ({ count = 200 }) => {
  const mesh = useRef<THREE.Points>(null);
  
  // Generate random initial positions and velocities
  const particles = useMemo(() => {
    const temp = [];
    for (let i = 0; i < count; i++) {
      const x = (Math.random() - 0.5) * 20;
      const y = (Math.random() - 0.5) * 20;
      const z = (Math.random() - 0.5) * 20;
      const speed = 0.02 + Math.random() * 0.05;
      temp.push({ x, y, z, speed });
    }
    return temp;
  }, [count]);

  const positions = useMemo(() => {
    const pos = new Float32Array(count * 3);
    particles.forEach((p, i) => {
      pos[i * 3] = p.x;
      pos[i * 3 + 1] = p.y;
      pos[i * 3 + 2] = p.z;
    });
    return pos;
  }, [particles, count]);

  useFrame(() => {
    if (mesh.current) {
      const positions = mesh.current.geometry.attributes.position.array as Float32Array;
      for (let i = 0; i < count; i++) {
        // Move down
        positions[i * 3 + 1] -= particles[i].speed;
        
        // Reset if too low
        if (positions[i * 3 + 1] < -10) {
          positions[i * 3 + 1] = 10;
        }
      }
      mesh.current.geometry.attributes.position.needsUpdate = true;
      
      // Gentle wind rotation
      mesh.current.rotation.y += 0.001;
    }
  });

  return (
    <points ref={mesh}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={positions.length / 3}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.15}
        color="#ffffff"
        transparent
        opacity={0.8}
        sizeAttenuation={true}
        depthWrite={false}
      />
    </points>
  );
};

export const MagicParticles: React.FC = () => {
  return (
    <group>
      {/* 1. Falling Snow - White, gentle */}
      <SnowParticles count={300} />

      {/* 2. Golden Magic Dust - Twinkling, floating */}
      <Sparkles
        count={250}
        scale={12}
        size={8}
        speed={0.8}
        opacity={0.9}
        color="#ffcc00" // Richer Gold
        noise={1} // More organic distribution
      />
      
      {/* 3. Subtle background warmth - Red/Green bokeh hints */}
      <Sparkles
        count={60}
        scale={18}
        size={25}
        speed={0.2}
        opacity={0.15}
        color="#ff2222" // Deep Red ambient
      />
      <Sparkles
        count={60}
        scale={18}
        size={25}
        speed={0.2}
        opacity={0.15}
        color="#22ff44" // Deep Green ambient
      />
    </group>
  );
};
