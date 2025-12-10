export enum TreeState {
  SCATTERED = 'SCATTERED',
  TREE_SHAPE = 'TREE_SHAPE'
}

export interface ParticleData {
  scatterPos: [number, number, number];
  treePos: [number, number, number];
  rotation: [number, number, number];
  scale: number;
  speed: number;
  weight: number; // 0 (light) to 1 (heavy) - affects movement amplitude
}

export interface UserImage {
  id: string;
  url: string; // Base64 data URL
}

export interface MorphConfig {
  count: number;
  color: string;
  materialType: 'metal' | 'velvet' | 'glass' | 'matte';
  scaleBase: number;
  shape: 'cone' | 'sphere' | 'box' | 'octahedron' | 'torus';
}