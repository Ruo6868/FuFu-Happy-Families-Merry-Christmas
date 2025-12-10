import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { TreeState } from '../types';
import { generateDualSystem } from '../utils/math';
import { foliageVertexShader, foliageFragmentShader } from '../shaders/foliage';

interface FoliageLayerProps {
  state: TreeState;
  count?: number;
}

export const FoliageLayer: React.FC<FoliageLayerProps> = ({ state, count = 8000 }) => {
  const materialRef = useRef<THREE.ShaderMaterial>(null);
  
  // Progress ref for shader uniform
  const progress = useRef(0);

  const { positions, scatterPositions, randoms } = useMemo(() => {
    const data = generateDualSystem(count, 18, 18, 7);
    const pos = new Float32Array(count * 3);
    const scat = new Float32Array(count * 3);
    const rands = new Float32Array(count);

    data.forEach((d, i) => {
      pos.set(d.treePos, i * 3);
      scat.set(d.scatterPos, i * 3);
      rands[i] = Math.random();
    });

    return { positions: pos, scatterPositions: scat, randoms: rands };
  }, [count]);

  useFrame((stateThree, delta) => {
    if (!materialRef.current) return;

    const target = state === TreeState.TREE_SHAPE ? 1 : 0;
    progress.current = THREE.MathUtils.lerp(progress.current, target, delta * 2);

    materialRef.current.uniforms.uTime.value = stateThree.clock.elapsedTime;
    materialRef.current.uniforms.uProgress.value = progress.current;
  });

  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    uProgress: { value: 0 },
    uSize: { value: 6.0 }, // Size of needles
    uColorBase: { value: new THREE.Color('#002211') }, // Deep dark green
    uColorTip: { value: new THREE.Color('#006633') }, // Lighter green tip
  }), []);

  return (
    <points position={[0, -1, 0]}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-aTreePos" args={[positions, 3]} />
        <bufferAttribute attach="attributes-aScatterPos" args={[scatterPositions, 3]} />
        <bufferAttribute attach="attributes-aRandom" args={[randoms, 1]} />
        <bufferAttribute attach="attributes-position" args={[positions, 3]} /> {/* Needs a default position to render */}
      </bufferGeometry>
      <shaderMaterial
        ref={materialRef}
        vertexShader={foliageVertexShader}
        fragmentShader={foliageFragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
};