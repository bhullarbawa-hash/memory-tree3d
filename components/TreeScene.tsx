import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment, ContactShadows } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import { Tree } from './Tree';
import { MagicParticles } from './MagicParticles';
import { PhotoData } from '../types';

interface TreeSceneProps {
  photos: PhotoData[];
  isExploded: boolean;
}

export const TreeScene: React.FC<TreeSceneProps> = ({ photos, isExploded }) => {
  return (
    <div className="w-full h-full relative bg-gradient-to-b from-slate-900 via-emerald-950 to-red-950">
      <Canvas
        shadows
        camera={{ position: [0, 2, 9], fov: 45 }}
        dpr={[1, 2]}
      >
        <Suspense fallback={null}>
          <Environment preset="night" />
          
          {/* Warm Christmas Lighting */}
          <ambientLight intensity={0.2} color="#ffd7a8" />
          
          {/* Main Key Light (Warm) */}
          <spotLight 
            position={[5, 10, 5]} 
            intensity={2} 
            angle={0.5} 
            penumbra={1} 
            color="#ffeedd" 
            castShadow 
          />
          
          {/* Fill Lights for Festivity */}
          <pointLight position={[-5, 2, -5]} intensity={1.5} color="#ff3333" distance={15} /> {/* Red glow */}
          <pointLight position={[5, 2, -5]} intensity={1.5} color="#33ff33" distance={15} /> {/* Green glow */}
          <pointLight position={[0, -2, 5]} intensity={1} color="#ffaa00" distance={10} /> {/* Gold underglow */}

          {/* Grouping the tree */}
          <group rotation={[0, 0, 0]}>
             <Tree photos={photos} isExploded={isExploded} />
          </group>

          {/* New Particle Effects */}
          <MagicParticles />

           <ContactShadows opacity={0.6} scale={12} blur={2.5} far={10} resolution={256} color="#000000" />
           
           <OrbitControls 
             autoRotate={!isExploded} // Stop rotation when exploded to let user explore
             autoRotateSpeed={0.5} 
             minPolarAngle={Math.PI / 3.5} 
             maxPolarAngle={Math.PI / 1.5}
             enablePan={false}
             maxDistance={15}
             minDistance={4}
           />

           {/* Cinematic Post Processing */}
           <EffectComposer disableNormalPass>
             <Bloom 
               luminanceThreshold={0.2} 
               mipmapBlur 
               intensity={0.8} 
               radius={0.6}
             />
             <Vignette eskil={false} offset={0.1} darkness={0.6} />
           </EffectComposer>
        </Suspense>
      </Canvas>
    </div>
  );
};
