import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useLoader } from '@react-three/fiber';
import { UserImage, TreeState } from '../types';
import { generateDualSystem } from '../utils/math';

interface PolaroidGalleryProps {
  images: UserImage[];
  state: TreeState;
}

const Polaroid: React.FC<{ url: string; position: THREE.Vector3; scatterPos: THREE.Vector3; state: TreeState; index: number }> = ({ url, position, scatterPos, state, index }) => {
  const mesh = useRef<THREE.Group>(null);
  const texture = useLoader(THREE.TextureLoader, url);
  const progress = useRef(0);
  
  // Random rotation for natural look
  const initialRot = useMemo(() => [
    (Math.random() - 0.5) * 0.5,
    (Math.random() - 0.5) * 0.5, 
    (Math.random() - 0.5) * 0.2
  ], []);

  useFrame((stateThree, delta) => {
    if(!mesh.current) return;
    
    const target = state === TreeState.TREE_SHAPE ? 1 : 0;
    progress.current = THREE.MathUtils.lerp(progress.current, target, delta * 2);
    const t = progress.current;
    
    // Position Interpolation
    const currentPos = new THREE.Vector3().lerpVectors(scatterPos, position, t);
    
    // Add floating
    const time = stateThree.clock.elapsedTime;
    if (t < 0.9) {
      currentPos.y += Math.sin(time + index) * 0.05;
      currentPos.x += Math.cos(time * 0.5 + index) * 0.05;
    }
    
    mesh.current.position.copy(currentPos);

    // Face outwards when on tree
    if (t > 0.5) {
        mesh.current.lookAt(0, currentPos.y, 0);
        mesh.current.rotateY(Math.PI); // Flip to face out
        mesh.current.rotateZ(Math.sin(time + index) * 0.05); // Gentle dangle
    } else {
        mesh.current.rotation.set(
            initialRot[0] + time * 0.1, 
            initialRot[1] + time * 0.1, 
            initialRot[2]
        );
    }
  });

  return (
    <group ref={mesh} scale={1.5}>
      {/* Photo Plane */}
      <mesh position={[0, 0, 0.01]}>
        <planeGeometry args={[1.6, 1.6]} />
        <meshBasicMaterial map={texture} side={THREE.DoubleSide} />
      </mesh>
      {/* White Border (Polaroid body) */}
      <mesh position={[0, -0.2, 0]}>
        <boxGeometry args={[1.8, 2.4, 0.01]} />
        <meshStandardMaterial color="#ffffff" roughness={0.8} />
      </mesh>
    </group>
  );
};

export const PolaroidGallery: React.FC<PolaroidGalleryProps> = ({ images, state }) => {
  // Generate positions near the surface of the tree
  const positions = useMemo(() => generateDualSystem(Math.max(images.length, 1), 12, 12, 6.5), [images.length]);

  return (
    <group position={[0, -1, 0]}>
      {images.map((img, i) => (
        <Polaroid 
          key={img.id} 
          url={img.url} 
          position={new THREE.Vector3(...positions[i].treePos)}
          scatterPos={new THREE.Vector3(...positions[i].scatterPos)}
          state={state}
          index={i}
        />
      ))}
    </group>
  );
};