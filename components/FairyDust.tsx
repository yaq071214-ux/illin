import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const FairyDust: React.FC<{ progress: number }> = ({ progress }) => {
  const count = 300;
  const mesh = useRef<THREE.InstancedMesh>(null);
  const dummy = new THREE.Object3D();
  
  // Initialize random positions
  const particles = useRef(new Array(count).fill(0).map(() => ({
    x: (Math.random() - 0.5) * 20,
    y: Math.random() * 20 - 10,
    z: (Math.random() - 0.5) * 20,
    speed: 0.02 + Math.random() * 0.05,
    offset: Math.random() * 100
  })));

  useFrame((state) => {
    if (!mesh.current) return;
    const t = state.clock.elapsedTime;
    
    // Only show dust when forming or formed
    const visibility = THREE.MathUtils.smoothstep(progress, 0.5, 1.0);
    if (visibility < 0.01) {
        mesh.current.scale.setScalar(0);
        return;
    } 
    mesh.current.scale.setScalar(1);

    particles.current.forEach((particle, i) => {
      // Spiral upwards
      particle.y += particle.speed;
      if (particle.y > 15) particle.y = -5;

      const r = 8 + Math.sin(t + particle.offset) * 2;
      const angle = particle.offset + t * 0.2;

      dummy.position.set(
        Math.cos(angle) * r,
        particle.y,
        Math.sin(angle) * r
      );
      
      const s = (Math.sin(t * 5 + particle.offset) + 1) * 0.05 * visibility;
      dummy.scale.setScalar(s);
      dummy.rotation.set(t, t, t);
      
      dummy.updateMatrix();
      mesh.current!.setMatrixAt(i, dummy.matrix);
    });
    mesh.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, count]}>
      <dodecahedronGeometry args={[1, 0]} />
      <meshBasicMaterial color="#fff" transparent opacity={0.6} blending={THREE.AdditiveBlending} />
    </instancedMesh>
  );
};

export default FairyDust;