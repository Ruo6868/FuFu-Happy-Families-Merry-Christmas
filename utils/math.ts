import { ParticleData } from '../types';

export const getScatterPosition = (radius: number): [number, number, number] => {
  const u = Math.random();
  const v = Math.random();
  const theta = 2 * Math.PI * u;
  const phi = Math.acos(2 * v - 1);
  const r = Math.cbrt(Math.random()) * radius;
  const sinPhi = Math.sin(phi);
  return [
    r * sinPhi * Math.cos(theta),
    r * sinPhi * Math.sin(theta),
    r * Math.cos(phi)
  ];
};

export const getTreePosition = (
  index: number,
  total: number,
  height: number,
  baseRadius: number
): [number, number, number] => {
  const y = (index / total) * height - height / 2;
  // Apply a curve to the radius to make it look more like a spruce (wider bottom, slightly curved)
  const progress = (y + height / 2) / height; 
  const r = baseRadius * Math.pow((1 - progress), 0.9) + (Math.random() * 0.8); 
  
  const angle = index * 2.39996;
  const x = Math.cos(angle) * r;
  const z = Math.sin(angle) * r;

  return [x, y, z];
};

export const generateDualSystem = (count: number, scatterRadius: number, treeHeight: number, treeBaseRadius: number): ParticleData[] => {
  const data: ParticleData[] = [];
  for (let i = 0; i < count; i++) {
    data.push({
      scatterPos: getScatterPosition(scatterRadius),
      treePos: getTreePosition(i, count, treeHeight, treeBaseRadius),
      rotation: [Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI],
      scale: 0.5 + Math.random() * 0.8,
      speed: 0.2 + Math.random() * 0.6,
      weight: Math.random() // Used for physics simulation feel
    });
  }
  return data;
};