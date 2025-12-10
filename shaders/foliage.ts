export const foliageVertexShader = `
  uniform float uTime;
  uniform float uProgress;
  uniform float uSize;
  
  attribute vec3 aScatterPos;
  attribute vec3 aTreePos;
  attribute float aRandom;
  
  varying float vAlpha;
  varying vec3 vColor;

  // Easing function for smooth transition
  float easeInOutCubic(float x) {
    return x < 0.5 ? 4.0 * x * x * x : 1.0 - pow(-2.0 * x + 2.0, 3.0) / 2.0;
  }

  void main() {
    float t = easeInOutCubic(uProgress);
    
    // Mix positions
    vec3 pos = mix(aScatterPos, aTreePos, t);
    
    // Add "breathing" wind effect
    float wind = sin(uTime * 1.5 + aRandom * 10.0) * 0.1;
    pos.x += wind * (1.0 - t * 0.5); // Less wind when tight in tree shape
    pos.y += cos(uTime * 1.0 + aRandom * 5.0) * 0.1 * (1.0 - t); // Float up/down when scattered

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    
    // Size attenuation
    gl_PointSize = uSize * (100.0 / -mvPosition.z);
    
    // Twinkle effect
    vAlpha = 0.6 + 0.4 * sin(uTime * 2.0 + aRandom * 20.0);
  }
`;

export const foliageFragmentShader = `
  uniform vec3 uColorBase;
  uniform vec3 uColorTip;
  
  varying float vAlpha;

  void main() {
    // Circular particle
    vec2 center = gl_PointCoord - 0.5;
    float dist = length(center);
    if (dist > 0.5) discard;
    
    // Soft glow edge
    float glow = 1.0 - (dist * 2.0);
    glow = pow(glow, 1.5);
    
    // Color gradient from center (tip) to edge (base)
    vec3 color = mix(uColorBase, uColorTip, glow * 0.5);
    
    gl_FragColor = vec4(color, vAlpha * glow);
  }
`;