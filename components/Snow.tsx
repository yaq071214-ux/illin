import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const Snow: React.FC = () => {
  const count = 1000;
  const mesh = useRef<THREE.InstancedMesh>(null);
  const dummy = new THREE.Object3D();

  const particles = useRef(new Array(count).fill(0).map(() => ({
    x: (Math.random() - 0.5) * 50,
    y: Math.random() * 40,
    z: (Math.random() - 0.5) * 50,
    speed: 0.05 + Math.random() * 0.1
  })));

  useFrame(() => {
    if (!mesh.current) return;
    
    particles.current.forEach((p, i) => {
      p.y -= p.speed;
      if (p.y < -10) p.y = 40;
      
      dummy.position.set(p.x, p.y, p.z);
      dummy.scale.setScalar(0.05);
      dummy.updateMatrix();
      mesh.current!.setMatrixAt(i, dummy.matrix);
    });
    mesh.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, count]}>
      <sphereGeometry args={[1, 8, 8]} />
      <meshBasicMaterial color="white" transparent opacity={0.4} />
    </instancedMesh>
  );
};

export default Snow;