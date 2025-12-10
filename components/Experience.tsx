import React from 'react';
import { OrbitControls, PerspectiveCamera, Environment, Float, Sparkles } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette, Noise } from '@react-three/postprocessing';
import { MorphingLayer } from './MorphingLayer';
import { FoliageLayer } from './FoliageLayer';
import { FairyLights } from './FairyLights';
import { PolaroidGallery } from './PolaroidGallery';
import { TreeState, UserImage } from '../types';

interface ExperienceProps {
  treeState: TreeState;
  userImages: UserImage[];
}

export const Experience: React.FC<ExperienceProps> = ({ treeState, userImages }) => {
  return (
    <>
      <PerspectiveCamera makeDefault position={[0, 2, 28]} fov={45} />
      <OrbitControls 
        enablePan={false} 
        maxPolarAngle={Math.PI / 1.5} 
        minDistance={10}
        maxDistance={40}
        autoRotate={treeState === TreeState.TREE_SHAPE}
        autoRotateSpeed={0.8}
        target={[0, 2, 0]}
      />

      {/* --- CINEMATIC LIGHTING --- */}
      <ambientLight intensity={0.1} color="#220000" /> {/* Dark Red ambient for warmth */}
      
      {/* Key Light (Warm Gold) */}
      <spotLight 
        position={[15, 20, 15]} 
        angle={0.4} 
        penumbra={1} 
        intensity={250} 
        color="#ffddaa" 
        castShadow 
        shadow-bias={-0.0001}
      />
      
      {/* Fill Light (Red Velvet Atmosphere) */}
      <pointLight position={[-15, 5, -10]} intensity={80} color="#ff0022" decay={2} distance={50} />
      
      {/* Rim Light (Cold contrast) */}
      <pointLight position={[0, 10, -20]} intensity={100} color="#0044ff" decay={2} />

      <group position={[0, -3, 0]}>
        
        {/* 1. FOLIAGE SYSTEM (The Needles) */}
        <FoliageLayer state={treeState} count={12000} />

        {/* 2. FAIRY LIGHTS (Twinkle) */}
        <FairyLights state={treeState} count={400} />

        {/* 3. ORNAMENTS: Heavy Red Velvet Boxes (Gifts/Heavy Decor) */}
        <MorphingLayer 
          state={treeState}
          config={{
            count: 40,
            color: '#880011', // Deep Red
            materialType: 'velvet',
            metalness: 0,
            roughness: 1,
            scaleBase: 0.8,
            shape: 'box'
          }}
          treeBase={7}
          treeHeight={12}
        />

        {/* 4. ORNAMENTS: Gold Baubles */}
        <MorphingLayer 
          state={treeState}
          config={{
            count: 150,
            color: '#FFD700',
            materialType: 'metal',
            metalness: 1,
            roughness: 0.15,
            scaleBase: 0.4,
            shape: 'sphere'
          }}
          treeBase={7.5}
          treeHeight={16}
        />

        {/* 5. ORNAMENTS: Glass/Diamond Accents */}
        <MorphingLayer 
          state={treeState}
          config={{
            count: 200,
            color: '#ffffff',
            materialType: 'glass',
            metalness: 0.5,
            roughness: 0,
            scaleBase: 0.25,
            shape: 'octahedron'
          }}
          treeBase={6.5}
          treeHeight={15}
        />

        {/* 6. USER POLAROIDS */}
        {userImages.length > 0 && <PolaroidGallery images={userImages} state={treeState} />}

      </group>

      {/* Floating Atmosphere */}
      <Float speed={1} rotationIntensity={0.5} floatIntensity={0.5}>
        <Sparkles 
          count={150} 
          scale={25} 
          size={5} 
          speed={0.2} 
          opacity={0.6} 
          color="#ffccaa" 
        />
      </Float>

      <Environment preset="sunset" environmentIntensity={0.8} />

      <EffectComposer disableNormalPass>
        <Bloom 
          luminanceThreshold={0.8} 
          mipmapBlur 
          intensity={1.2} 
          radius={0.5} 
        />
        <Vignette eskil={false} offset={0.2} darkness={0.8} />
        <Noise opacity={0.03} />
      </EffectComposer>
    </>
  );
};