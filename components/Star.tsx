import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { TREE_HEIGHT, COLORS } from '../constants';
import * as THREE from 'three';

interface StarProps {
  progress: number;
}

const Star: React.FC<StarProps> = ({ progress }) => {
  const groupRef = useRef<THREE.Group>(null);
  const targetY = TREE_HEIGHT / 2 + 2.5;

  const starGeometry = useMemo(() => {
    const shape = new THREE.Shape();
    const points = 5;
    const outerRadius = 1.2;
    const innerRadius = 0.5;
    
    for (let i = 0; i < points * 2; i++) {
      const r = i % 2 === 0 ? outerRadius : innerRadius;
      const a = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2; // Rotate to point up
      shape.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    
    const geo = new THREE.ExtrudeGeometry(shape, { 
        depth: 0.4, 
        bevelEnabled: true, 
        bevelThickness: 0.1, 
        bevelSize: 0.1, 
        bevelSegments: 2 
    });
    geo.center();
    return geo;
  }, []);

  // Procedural Bow Geometries
  const { loopGeo, tailGeo } = useMemo(() => {
    // 1. Loop Shape (Half of the bow)
    const loopShape = new THREE.Shape();
    loopShape.moveTo(0, 0);
    loopShape.bezierCurveTo(0.5, 0.8, 1.5, 0.5, 1.2, 0);
    loopShape.bezierCurveTo(1.5, -0.5, 0.5, -0.8, 0, 0);
    
    const loopG = new THREE.ExtrudeGeometry(loopShape, {
       depth: 0.2, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 3
    });

    // 2. Ribbon Tail Shape
    const tailShape = new THREE.Shape();
    tailShape.moveTo(0, 0);
    tailShape.bezierCurveTo(0.2, -0.5, 0.3, -1.0, 0.8, -2.0); // Curve out
    tailShape.lineTo(0.2, -1.8); // V-cut end 1
    tailShape.lineTo(0.4, -2.0); // V-cut end 2
    tailShape.bezierCurveTo(0.0, -1.0, -0.1, -0.5, 0, 0);

    const tailG = new THREE.ExtrudeGeometry(tailShape, {
        depth: 0.1, bevelEnabled: false
    });

    return { loopGeo: loopG, tailGeo: tailG };
  }, []);

  useFrame((state) => {
    if (!groupRef.current) return;
    
    // Position Lerp from high above (chaos) to tree top
    const startY = 30;
    const currentY = THREE.MathUtils.lerp(startY, targetY, progress);
    
    groupRef.current.position.set(0, currentY, 0);
    
    // Scale & Rotation
    const s = THREE.MathUtils.lerp(0, 0.6, progress);
    groupRef.current.scale.setScalar(s);
    groupRef.current.rotation.y = state.clock.elapsedTime * 0.5;
    
    // Gentle bobbing
    groupRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.5) * 0.05;
  });

  return (
    <group ref={groupRef}>
      {/* Golden Star */}
      <mesh geometry={starGeometry}>
        <meshStandardMaterial 
          color={COLORS.GOLD} 
          emissive={COLORS.GOLD}
          emissiveIntensity={0.5}
          roughness={0.2}
          metalness={1.0}
          toneMapped={false} 
        />
      </mesh>

      {/* Silk Bow (Positioned underneath) */}
      <group position={[0, -0.8, 0]} scale={[0.8, 0.8, 0.8]}>
         {/* Right Loop */}
         <mesh geometry={loopGeo} position={[0.1, 0, 0]} rotation={[0, 0, -0.2]}>
            <meshPhysicalMaterial 
               color="#ffe4e1" 
               roughness={0.4} 
               metalness={0.1} 
               clearcoat={1.0}
               side={THREE.DoubleSide}
            />
         </mesh>
         {/* Left Loop (Mirrored) */}
         <mesh geometry={loopGeo} position={[-0.1, 0, 0]} rotation={[0, Math.PI, 0.2]}>
            <meshPhysicalMaterial 
               color="#ffe4e1" 
               roughness={0.4} 
               metalness={0.1} 
               clearcoat={1.0}
               side={THREE.DoubleSide}
            />
         </mesh>
         
         {/* Knot */}
         <mesh position={[0, 0, 0.1]}>
            <sphereGeometry args={[0.25, 16, 16]} />
            <meshPhysicalMaterial color="#ffe4e1" roughness={0.4} metalness={0.1} clearcoat={1.0} />
         </mesh>

         {/* Tails */}
         <mesh geometry={tailGeo} position={[0.2, -0.2, 0]} rotation={[0, 0, -0.3]}>
             <meshPhysicalMaterial color="#ffe4e1" roughness={0.4} metalness={0.1} clearcoat={1.0} side={THREE.DoubleSide}/>
         </mesh>
         <mesh geometry={tailGeo} position={[-0.2, -0.2, 0]} rotation={[0, Math.PI, -0.3]}>
             <meshPhysicalMaterial color="#ffe4e1" roughness={0.4} metalness={0.1} clearcoat={1.0} side={THREE.DoubleSide}/>
         </mesh>
      </group>
    </group>
  );
};

export default Star;