import React, { useState, Suspense, useEffect, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { Loader } from '@react-three/drei';
import { Experience } from './components/Experience';
import { Overlay } from './components/Overlay';
import { TreeState, UserImage } from './types';

// Simple copyright-free Christmas-like loop (placeholder)
const AUDIO_URL = "https://cdn.pixabay.com/download/audio/2022/11/22/audio_febc508520.mp3?filename=christmas-magic-127357.mp3";

function App() {
  const [treeState, setTreeState] = useState<TreeState>(TreeState.SCATTERED);
  const [userImages, setUserImages] = useState<UserImage[]>([]);
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    audioRef.current = new Audio(AUDIO_URL);
    audioRef.current.loop = true;
    audioRef.current.volume = 0.5;

    return () => {
      audioRef.current?.pause();
    };
  }, []);

  const toggleState = () => {
    setTreeState(prev => 
      prev === TreeState.SCATTERED ? TreeState.TREE_SHAPE : TreeState.SCATTERED
    );
  };

  const toggleAudio = () => {
    if (!audioRef.current) return;
    
    if (isAudioPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play().catch(e => console.log("Audio play failed interaction required"));
    }
    setIsAudioPlaying(!isAudioPlaying);
  };

  const handleImageUpload = (base64: string) => {
    const newImage: UserImage = {
      id: Date.now().toString(),
      url: base64
    };
    setUserImages(prev => [...prev, newImage]);
    // Automatically assemble tree to show the photo
    if (treeState === TreeState.SCATTERED) {
        setTreeState(TreeState.TREE_SHAPE);
    }
  };

  return (
    <div className="w-full h-screen bg-[#050002] relative">
      <Canvas
        shadows
        dpr={[1, 2]}
        gl={{ 
          antialias: false, 
          toneMappingExposure: 1.1,
          powerPreference: "high-performance"
        }}
      >
        <Suspense fallback={null}>
          <Experience treeState={treeState} userImages={userImages} />
        </Suspense>
      </Canvas>

      <Loader 
        containerStyles={{ background: '#050002' }}
        innerStyles={{ width: '200px', height: '2px', background: '#330000' }}
        barStyles={{ background: '#eebb88', height: '2px' }}
        dataStyles={{ color: '#eebb88', fontFamily: 'serif', fontSize: '12px' }}
      />

      <Overlay 
        currentState={treeState} 
        onToggle={toggleState} 
        onImageUpload={handleImageUpload}
        toggleAudio={toggleAudio}
        isAudioPlaying={isAudioPlaying}
      />
    </div>
  );
}

export default App;