import React, { useMemo, useRef, useLayoutEffect } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { TreeState, MorphConfig } from '../types';
import { generateDualSystem } from '../utils/math';

interface MorphingLayerProps {
  state: TreeState;
  config: MorphConfig;
  treeHeight?: number;
  treeBase?: number;
  scatterRadius?: number;
}

const tempObject = new THREE.Object3D();
const tempPos = new THREE.Vector3();
const vecScatter = new THREE.Vector3();
const vecTree = new THREE.Vector3();

export const MorphingLayer: React.FC<MorphingLayerProps> = ({
  state,
  config,
  treeHeight = 14,
  treeBase = 5,
  scatterRadius = 15
}) => {
  const meshRef = useRef<THREE.InstancedMesh>(null);

  const particles = useMemo(() => 
    generateDualSystem(config.count, scatterRadius, treeHeight, treeBase), 
  [config.count, scatterRadius, treeHeight, treeBase]);

  const progress = useRef(0);

  useLayoutEffect(() => {
    if (meshRef.current) {
      particles.forEach((p, i) => {
        tempObject.rotation.set(p.rotation[0], p.rotation[1], p.rotation[2]);
        tempObject.scale.setScalar(p.scale * config.scaleBase);
        tempObject.updateMatrix();
        meshRef.current!.setMatrixAt(i, tempObject.matrix);
      });
      meshRef.current.instanceMatrix.needsUpdate = true;
    }
  }, [particles, config.scaleBase]);

  useFrame((stateThree, delta) => {
    if (!meshRef.current) return;

    const target = state === TreeState.TREE_SHAPE ? 1 : 0;
    progress.current = THREE.MathUtils.lerp(progress.current, target, delta * 2.5);

    const t = progress.current;
    // Smoother cubic ease
    const easedT = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

    const time = stateThree.clock.getElapsedTime();

    particles.forEach((data, i) => {
      vecScatter.set(...data.scatterPos);
      vecTree.set(...data.treePos);

      // Physics Logic: Heavier items (weight ~ 1) float less and move slower
      const floatAmp = (1.2 - data.weight) * 0.05; 
      
      if (t < 0.95) {
        // Scatter state movement
        vecScatter.y += Math.sin(time * data.speed + i) * floatAmp;
        vecScatter.x += Math.cos(time * data.speed * 0.5 + i) * floatAmp;
      }

      if (t > 0.05) {
        // Tree state shimmer
        const angle = time * 0.05;
        const x = vecTree.x * Math.cos(angle) - vecTree.z * Math.sin(angle);
        const z = vecTree.x * Math.sin(angle) + vecTree.z * Math.cos(angle);
        vecTree.set(x, vecTree.y, z);
      }

      // Interpolate
      tempPos.lerpVectors(vecScatter, vecTree, easedT);
      tempObject.position.copy(tempPos);
      
      // Rotate
      tempObject.rotation.set(
        data.rotation[0] + time * 0.2 * (1 - data.weight), 
        data.rotation[1] + time * 0.1, 
        data.rotation[2]
      );
      
      // Pulse scale slightly for lights, constant for solids
      const scalePulse = config.shape === 'sphere' ? 1 : (0.95 + 0.05 * Math.sin(time * 3 + i));
      tempObject.scale.setScalar(data.scale * config.scaleBase * scalePulse);
      
      tempObject.updateMatrix();
      meshRef.current!.setMatrixAt(i, tempObject.matrix);
    });

    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  // Material Factory
  let Material: React.ReactElement;
  
  if (config.materialType === 'velvet') {
    // Red Velvet: High roughness, clearcoat for the sheen
    Material = (
      <meshPhysicalMaterial
        color={config.color}
        roughness={0.7}
        metalness={0.1}
        clearcoat={1.0}
        clearcoatRoughness={0.35}
        sheen={1.0}
        sheenColor="#ffcccc"
      />
    );
  } else if (config.materialType === 'metal') {
    Material = (
      <meshStandardMaterial
        color={config.color}
        roughness={0.15}
        metalness={1.0}
        envMapIntensity={1.5}
      />
    );
  } else if (config.materialType === 'glass') {
    Material = (
      <meshPhysicalMaterial
        color={config.color}
        roughness={0.0}
        metalness={0.1}
        transmission={0.6}
        thickness={1}
      />
    );
  } else {
    Material = <meshStandardMaterial color={config.color} roughness={0.5} />;
  }

  // Geometry Factory
  let Geometry = <octahedronGeometry args={[1, 0]} />;
  if (config.shape === 'sphere') Geometry = <sphereGeometry args={[1, 32, 32]} />;
  if (config.shape === 'box') Geometry = <boxGeometry args={[1, 1, 1]} />;

  return (
    <instancedMesh
      ref={meshRef}
      args={[undefined, undefined, config.count]}
      castShadow
      receiveShadow
    >
      {Geometry}
      {Material}
    </instancedMesh>
  );
};