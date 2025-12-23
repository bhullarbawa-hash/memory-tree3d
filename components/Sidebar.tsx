import React, { useRef } from 'react';
import { Upload, X, Image as ImageIcon, TreePine } from 'lucide-react';
import { PhotoData } from '../types';

interface SidebarProps {
  photos: PhotoData[];
  onUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onRemove: (id: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ photos, onUpload, onRemove }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="absolute top-4 left-4 z-10 flex flex-col gap-4 max-w-xs w-full">
      {/* Header Card */}
      <div className="bg-black/40 backdrop-blur-md border border-white/10 p-5 rounded-2xl shadow-xl">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 bg-gradient-to-br from-red-600 to-red-800 rounded-lg shadow-lg">
            <TreePine className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-amber-200 to-amber-500">
            Memory Tree
          </h1>
        </div>
        <p className="text-amber-100/70 text-sm mb-4">
          Upload your photos to build your 3D Christmas memories.
        </p>
        
        <button 
          onClick={() => fileInputRef.current?.click()}
          className="w-full flex items-center justify-center gap-2 bg-emerald-700 hover:bg-emerald-600 text-white py-3 px-4 rounded-xl transition-all shadow-lg hover:shadow-emerald-900/50 active:scale-95 group"
        >
          <Upload className="w-4 h-4 group-hover:-translate-y-0.5 transition-transform" />
          <span className="font-semibold">Add Photos</span>
        </button>
        <input 
          ref={fileInputRef}
          type="file" 
          multiple 
          accept="image/*" 
          className="hidden" 
          onChange={onUpload}
        />
      </div>

      {/* Photo List - Only show if there are photos */}
      {photos.length > 0 && (
        <div className="bg-black/40 backdrop-blur-md border border-white/10 p-4 rounded-2xl shadow-xl max-h-[50vh] overflow-y-auto">
          <h2 className="text-xs font-bold text-white/50 uppercase tracking-wider mb-3">
            Leaves ({photos.length})
          </h2>
          <div className="space-y-2">
            {photos.map((photo) => (
              <div key={photo.id} className="group flex items-center gap-3 bg-white/5 hover:bg-white/10 p-2 rounded-lg transition-colors border border-transparent hover:border-white/20">
                <div className="w-10 h-10 rounded-md overflow-hidden bg-white/10 relative shrink-0">
                  <img src={photo.url} alt="thumbnail" className="w-full h-full object-cover" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-white/90 truncate">Memory {photo.id.slice(0, 4)}</p>
                </div>
                <button 
                  onClick={() => onRemove(photo.id)}
                  className="p-1.5 text-white/40 hover:text-red-400 hover:bg-red-400/10 rounded-full transition-colors opacity-0 group-hover:opacity-100"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
      
      {photos.length === 0 && (
        <div className="bg-black/30 backdrop-blur-sm border border-white/5 p-4 rounded-xl text-center">
            <p className="text-xs text-white/40">Default placeholder images are currently shown.</p>
        </div>
      )}
    </div>
  );
};
