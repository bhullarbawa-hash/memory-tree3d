import React, { useState, useEffect } from 'react';
import { TreeScene } from './components/TreeScene';
import { Sidebar } from './components/Sidebar';
import { GestureHandler } from './components/GestureHandler';
import { BackgroundMusic } from './components/BackgroundMusic';
import { PhotoData } from './types';

function App() {
  const [photos, setPhotos] = useState<PhotoData[]>([]);
  const [isExploded, setIsExploded] = useState(false);

  // Cleanup object URLs to avoid memory leaks
  useEffect(() => {
    return () => {
      photos.forEach(photo => {
        if (photo.url.startsWith('blob:')) {
          URL.revokeObjectURL(photo.url);
        }
      });
    };
  }, [photos]);

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newPhotos: PhotoData[] = Array.from(e.target.files).map((f) => {
        const file = f as File;
        return {
          id: Math.random().toString(36).substring(7),
          url: URL.createObjectURL(file),
          file
        };
      });
      setPhotos(prev => [...prev, ...newPhotos]);
    }
  };

  const handleRemove = (id: string) => {
    setPhotos(prev => {
      const target = prev.find(p => p.id === id);
      if (target && target.url.startsWith('blob:')) {
        URL.revokeObjectURL(target.url);
      }
      return prev.filter(p => p.id !== id);
    });
  };

  return (
    <div className="w-full h-screen overflow-hidden font-sans text-white">
      {/* Background Music Handler (Top Right UI) */}
      <BackgroundMusic />

      {/* 3D Scene Layer */}
      <div className="absolute inset-0 z-0">
        <TreeScene photos={photos} isExploded={isExploded} />
      </div>

      {/* UI Overlay Layer */}
      <Sidebar 
        photos={photos} 
        onUpload={handleUpload} 
        onRemove={handleRemove} 
      />
      
      {/* Gesture Control Layer */}
      <GestureHandler onExplodeChange={setIsExploded} />

      {/* Footer / Instructions */}
      <div className="absolute bottom-6 left-0 right-0 z-0 pointer-events-none text-center">
        <p className="text-white/30 text-xs tracking-widest uppercase drop-shadow-md">
          Drag to Rotate • Scroll to Zoom • Show Palm/Fist to Interact
        </p>
      </div>
    </div>
  );
}

export default App;