import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { TreeState } from '../types';
import { generateDualSystem } from '../utils/math';

interface FairyLightsProps {
  state: TreeState;
  count?: number;
}

export const FairyLights: React.FC<FairyLightsProps> = ({ state, count = 300 }) => {
  const ref = useRef<THREE.Points>(null);
  const progress = useRef(0);

  const { positions, scatterPositions, phases } = useMemo(() => {
    const data = generateDualSystem(count, 16, 17, 6.5);
    const pos = new Float32Array(count * 3);
    const scat = new Float32Array(count * 3);
    const ph = new Float32Array(count);

    data.forEach((d, i) => {
      pos.set(d.treePos, i * 3);
      scat.set(d.scatterPos, i * 3);
      ph[i] = Math.random() * Math.PI * 2;
    });

    return { positions: pos, scatterPositions: scat, phases: ph };
  }, [count]);

  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    uProgress: { value: 0 },
    uColor: { value: new THREE.Color('#ffaa55') }, // Warm light
  }), []);

  useFrame((stateThree, delta) => {
    if (!ref.current) return;
    const shader = (ref.current.material as THREE.ShaderMaterial);
    
    const target = state === TreeState.TREE_SHAPE ? 1 : 0;
    progress.current = THREE.MathUtils.lerp(progress.current, target, delta * 2.5);

    shader.uniforms.uTime.value = stateThree.clock.elapsedTime;
    shader.uniforms.uProgress.value = progress.current;
  });

  const vertexShader = `
    uniform float uTime;
    uniform float uProgress;
    attribute vec3 aScatterPos;
    attribute vec3 aTreePos;
    attribute float aPhase;
    varying float vAlpha;

    void main() {
      vec3 pos = mix(aScatterPos, aTreePos, uProgress);
      
      // Floating movement
      pos.y += sin(uTime + aPhase) * 0.2 * (1.0 - uProgress);
      
      vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
      gl_Position = projectionMatrix * mvPosition;
      gl_PointSize = (8.0 + 4.0 * sin(uTime * 3.0 + aPhase)) * (100.0 / -mvPosition.z);
      
      vAlpha = 0.5 + 0.5 * sin(uTime * 2.0 + aPhase * 3.0);
    }
  `;

  const fragmentShader = `
    uniform vec3 uColor;
    varying float vAlpha;
    void main() {
      vec2 center = gl_PointCoord - 0.5;
      float dist = length(center);
      if (dist > 0.5) discard;
      float glow = 1.0 - (dist * 2.0);
      glow = pow(glow, 2.0);
      gl_FragColor = vec4(uColor, vAlpha * glow);
    }
  `;

  return (
    <points ref={ref} position={[0, -1, 0]}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-aTreePos" args={[positions, 3]} />
        <bufferAttribute attach="attributes-aScatterPos" args={[scatterPositions, 3]} />
        <bufferAttribute attach="attributes-aPhase" args={[phases, 1]} />
      </bufferGeometry>
      <shaderMaterial 
        uniforms={uniforms}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
};