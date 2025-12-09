import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { PARTICLE_COUNT, TREE_HEIGHT, TREE_RADIUS_BASE, COLORS } from '../constants';

const FoliageShaderMaterial = {
  uniforms: {
    uTime: { value: 0 },
    uProgress: { value: 0 }, // 0 = Chaos, 1 = Formed
    uColorBase: { value: COLORS.FOLIAGE_BASE },
    uColorTip: { value: COLORS.FOLIAGE_TIP },
    uColorSilver: { value: COLORS.SILVER },
  },
  vertexShader: `
    uniform float uTime;
    uniform float uProgress;
    attribute vec3 aPositionChaos;
    attribute vec3 aPositionTarget;
    attribute float aRandom;
    
    varying vec2 vUv;
    varying float vRandom;
    varying float vDepth;

    // Cubic easing for smooth transition
    float easeOutCubic(float x) {
      return 1.0 - pow(1.0 - x, 3.0);
    }

    void main() {
      vUv = uv;
      vRandom = aRandom;

      // Interpolate positions
      float ease = easeOutCubic(uProgress);
      
      // Add some noise to the movement based on particle index
      float delay = aRandom * 0.5; 
      float localProgress = smoothstep(0.0, 1.0, (uProgress * (1.0 + delay)) - delay * 0.5);
      
      vec3 pos = mix(aPositionChaos, aPositionTarget, localProgress);

      // Add "breathing" wind effect when formed
      if (uProgress > 0.8) {
        float wind = sin(uTime * 2.0 + pos.y * 0.5) * 0.1;
        pos.x += wind * (pos.y / 15.0); // More sway at top
        pos.z += cos(uTime * 1.5 + pos.y * 0.5) * 0.1 * (pos.y / 15.0);
      }

      vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
      gl_Position = projectionMatrix * mvPosition;
      
      // Size attenuation
      gl_PointSize = (2.5 * aRandom + 1.0) * (30.0 / -mvPosition.z);
      vDepth = -mvPosition.z;
    }
  `,
  fragmentShader: `
    uniform vec3 uColorBase;
    uniform vec3 uColorTip;
    uniform vec3 uColorSilver;
    varying float vRandom;
    varying float vDepth;

    void main() {
      // Circular particle
      vec2 xy = gl_PointCoord.xy - vec2(0.5);
      float ll = length(xy);
      if (ll > 0.5) discard;

      // Color Mixing
      vec3 color = mix(uColorBase, uColorTip, vRandom);
      
      // Add Silver Highlights (Snow/Ice effect)
      if (vRandom > 0.9) {
        color = mix(color, uColorSilver, 0.9);
      }

      gl_FragColor = vec4(color, 1.0);
    }
  `
};

interface FoliageProps {
  progress: number;
}

const Foliage: React.FC<FoliageProps> = ({ progress }) => {
  const shaderRef = useRef<THREE.ShaderMaterial>(null);

  const { chaos, target, randoms } = useMemo(() => {
    const chaosArr = new Float32Array(PARTICLE_COUNT * 3);
    const targetArr = new Float32Array(PARTICLE_COUNT * 3);
    const randomsArr = new Float32Array(PARTICLE_COUNT);

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      // Chaos: Random sphere distribution
      const r = 25 * Math.cbrt(Math.random());
      const theta = Math.random() * 2 * Math.PI;
      const phi = Math.acos(2 * Math.random() - 1);
      
      chaosArr[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      chaosArr[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      chaosArr[i * 3 + 2] = r * Math.cos(phi);

      // Target: Cone distribution (Shell focus)
      const y = Math.random() * TREE_HEIGHT; // 0 to Height
      const coneRadiusAtY = TREE_RADIUS_BASE * (1 - y / TREE_HEIGHT);
      const angle = Math.random() * 2 * Math.PI;
      
      // Logic: 80% on outer shell (0.8 - 1.0), 20% internal (0 - 1.0)
      const isSurface = Math.random() > 0.2;
      let rNorm = Math.random(); 
      if (isSurface) {
        rNorm = 0.8 + 0.2 * rNorm; // Map 0-1 to 0.8-1
      }
      
      // Sqrt for uniform area distribution within the slice
      const radius = coneRadiusAtY * Math.sqrt(rNorm);

      targetArr[i * 3] = radius * Math.cos(angle);
      targetArr[i * 3 + 1] = y - TREE_HEIGHT / 2 + 2; // Center Y
      targetArr[i * 3 + 2] = radius * Math.sin(angle);

      randomsArr[i] = Math.random();
    }

    return { chaos: chaosArr, target: targetArr, randoms: randomsArr };
  }, []);

  useFrame((state) => {
    if (shaderRef.current) {
      shaderRef.current.uniforms.uTime.value = state.clock.elapsedTime;
      // Smooth lerp for the shader uniform
      shaderRef.current.uniforms.uProgress.value = THREE.MathUtils.lerp(
        shaderRef.current.uniforms.uProgress.value,
        progress,
        0.05
      );
    }
  });

  return (
    <points>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position" 
          count={PARTICLE_COUNT}
          array={chaos}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-aPositionChaos"
          count={PARTICLE_COUNT}
          array={chaos}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-aPositionTarget"
          count={PARTICLE_COUNT}
          array={target}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-aRandom"
          count={PARTICLE_COUNT}
          array={randoms}
          itemSize={1}
        />
      </bufferGeometry>
      <shaderMaterial
        ref={shaderRef}
        args={[FoliageShaderMaterial]}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
};

export default Foliage;