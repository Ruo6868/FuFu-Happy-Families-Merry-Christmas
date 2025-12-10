import React, { useRef, useState } from 'react';
import { TreeState } from '../types';

interface OverlayProps {
  currentState: TreeState;
  onToggle: () => void;
  onImageUpload: (base64: string) => void;
  toggleAudio: () => void;
  isAudioPlaying: boolean;
}

export const Overlay: React.FC<OverlayProps> = ({ 
  currentState, 
  onToggle, 
  onImageUpload, 
  toggleAudio, 
  isAudioPlaying 
}) => {
  const isTree = currentState === TreeState.TREE_SHAPE;
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsProcessing(true);

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        // Create Canvas for Polaroid Effect
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        const width = 500;
        const height = 600;
        
        if (ctx) {
          canvas.width = width;
          canvas.height = height;

          // 1. Draw White Background (Paper)
          ctx.fillStyle = '#fdfdfd';
          ctx.fillRect(0, 0, width, height);

          // 2. Draw slight shadow/texture (optional)
          ctx.fillStyle = 'rgba(0,0,0,0.02)';
          ctx.fillRect(0, 500, width, 100); // Bottom area slightly darker

          // 3. Draw Image (Square aspect ratio focused)
          // Calculate aspect ratio crop
          const size = Math.min(img.width, img.height);
          const sx = (img.width - size) / 2;
          const sy = (img.height - size) / 2;

          // Margin: 25px sides/top
          ctx.drawImage(img, sx, sy, size, size, 25, 25, 450, 450);

          // 4. Add "FuFu Family" Text stamp
          ctx.font = '24px "Cinzel", serif';
          ctx.fillStyle = '#880011'; // Dark Red
          ctx.textAlign = 'center';
          ctx.fillText('FuFu Happy Families', 250, 550);
          
          ctx.font = 'italic 16px "Playfair Display", serif';
          ctx.fillStyle = '#555';
          ctx.fillText('Merry Christmas 2024', 250, 575);

          // 5. Output
          const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
          onImageUpload(dataUrl);
        }
        setIsProcessing(false);
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-6 md:p-12 z-10 text-white select-none">
      
      {/* --- HEADER --- */}
      <header className="flex flex-col items-start gap-1 animate-fade-in-down">
        <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-[#eebb88] drop-shadow-[0_2px_15px_rgba(255,100,50,0.6)]" style={{ fontFamily: '"Cinzel", serif' }}>
          FuFu
        </h1>
        <h2 className="text-xl md:text-3xl font-light tracking-widest text-[#ffccaa]" style={{ fontFamily: '"Playfair Display", serif' }}>
          Happy Families
        </h2>
        <p className="text-xs tracking-[0.4em] uppercase opacity-70 mt-2 text-red-200">
          Merry Christmas
        </p>
      </header>

      {/* --- CONTROLS --- */}
      <div className="absolute top-1/2 left-0 w-full flex flex-col items-center justify-center gap-6 transform -translate-y-1/2 pointer-events-auto">
        
        {/* Main Toggle Button */}
        <button
          onClick={onToggle}
          className={`
            relative group px-10 py-5 overflow-hidden rounded-full 
            transition-all duration-700 ease-out border border-[#FFD700]/40 backdrop-blur-sm
            ${isTree ? 'bg-[#3a0a10]/80' : 'bg-[#000]/20'}
            hover:border-[#FFD700] hover:shadow-[0_0_40px_rgba(255,100,0,0.4)]
          `}
        >
          <span className="relative flex items-center gap-3">
            <span className="text-[#FFD700] font-serif tracking-widest text-sm uppercase">
              {isTree ? 'Open Gifts' : 'Gather Family'}
            </span>
            <div className={`w-2 h-2 rounded-full bg-[#FFD700] shadow-[0_0_10px_#FFD700] ${isTree ? 'animate-pulse' : ''}`} />
          </span>
        </button>

        {/* Actions Row */}
        <div className="flex gap-4">
          {/* Upload Button */}
          <button 
            onClick={() => fileInputRef.current?.click()}
            disabled={isProcessing}
            className="w-12 h-12 rounded-full border border-white/20 bg-white/5 hover:bg-white/10 flex items-center justify-center transition-all hover:scale-110 active:scale-95"
            title="Add Family Photo"
          >
            {isProcessing ? (
              <div className="w-4 h-4 border-2 border-white/50 border-t-white rounded-full animate-spin" />
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-[#eebb88]">
                <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"></path>
                <circle cx="12" cy="13" r="3"></circle>
              </svg>
            )}
          </button>
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileChange} 
            accept="image/*" 
            className="hidden" 
          />

          {/* Audio Button */}
          <button 
            onClick={toggleAudio}
            className={`w-12 h-12 rounded-full border border-white/20 flex items-center justify-center transition-all hover:scale-110 active:scale-95 ${isAudioPlaying ? 'bg-[#eebb88]/20 border-[#eebb88]/50' : 'bg-white/5'}`}
            title="Toggle Music"
          >
             <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={isAudioPlaying ? "text-[#eebb88]" : "text-white/60"}>
                <path d="M9 18V5l12-2v13"></path>
                <circle cx="6" cy="18" r="3"></circle>
                <circle cx="18" cy="16" r="3"></circle>
              </svg>
          </button>
        </div>
      </div>

      {/* --- FOOTER --- */}
      <footer className="flex justify-between items-end opacity-60">
        <div className="flex flex-col gap-1">
          <div className="w-24 h-[1px] bg-gradient-to-r from-[#eebb88] to-transparent"></div>
          <span className="text-[10px] text-[#eebb88] font-serif uppercase tracking-widest">Arix Signature</span>
        </div>
        <p className="text-[10px] md:text-xs font-serif italic text-right tracking-wider text-red-100/70">
          "The warmth of home in every pixel"
        </p>
      </footer>
    </div>
  );
};