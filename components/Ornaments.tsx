import React, { useMemo, useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ORNAMENT_COUNT, TREE_HEIGHT, TREE_RADIUS_BASE, COLORS } from '../constants';

// --- Geometries ---

// 1. Pearl (Sphere) - High Res for closeups
const sphereGeo = new THREE.SphereGeometry(1, 16, 16);

// 2. Simple Octahedron (8-sided)
const octaGeo = new THREE.OctahedronGeometry(1, 0);

// 3. Heart Shape Extrusion
const heartShape = new THREE.Shape();
const hx = 0, hy = 0;
heartShape.moveTo(hx + 0.25, hy + 0.25);
heartShape.bezierCurveTo(hx + 0.25, hy + 0.25, hx + 0.20, hy, hx, hy);
heartShape.bezierCurveTo(hx - 0.30, hy, hx - 0.30, hy + 0.35, hx - 0.30, hy + 0.35);
heartShape.bezierCurveTo(hx - 0.30, hy + 0.55, hx - 0.10, hy + 0.77, hx + 0.25, hy + 0.95);
heartShape.bezierCurveTo(hx + 0.60, hy + 0.77, hx + 0.80, hy + 0.55, hx + 0.80, hy + 0.35);
heartShape.bezierCurveTo(hx + 0.80, hy + 0.35, hx + 0.80, hy, hx + 0.50, hy);
heartShape.bezierCurveTo(hx + 0.35, hy, hx + 0.25, hy + 0.25, hx + 0.25, hy + 0.25);
const heartGeo = new THREE.ExtrudeGeometry(heartShape, { depth: 0.2, bevelEnabled: true, bevelSegments: 2, steps: 2, bevelSize: 0.05, bevelThickness: 0.05 });
heartGeo.center();

// 4. Star Shape (5 points)
const starShape = new THREE.Shape();
const points5 = 5;
for (let i = 0; i < points5 * 2; i++) {
  const l = i % 2 === 1 ? 0.25 : 0.5;
  const a = (i / (points5 * 2)) * Math.PI * 2;
  starShape.lineTo(Math.cos(a) * l, Math.sin(a) * l);
}
const starGeo = new THREE.ExtrudeGeometry(starShape, { depth: 0.1, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 1 });
starGeo.center();

// 5. Hexagram Shape (6 points)
const hexShape = new THREE.Shape();
const points6 = 6;
for (let i = 0; i < points6 * 2; i++) {
  const l = i % 2 === 1 ? 0.25 : 0.5;
  const a = (i / (points6 * 2)) * Math.PI * 2;
  hexShape.lineTo(Math.cos(a) * l, Math.sin(a) * l);
}
const hexGeo = new THREE.ExtrudeGeometry(hexShape, { depth: 0.1, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 1 });
hexGeo.center();

// --- Types ---

type OrnamentType = 'pearl' | 'star' | 'hex' | 'heart' | 'sphere_ornament' | 'octa';

interface InstanceData {
  chaosPos: THREE.Vector3;
  targetPos: THREE.Vector3;
  color: THREE.Color;
  scale: number;
  speed: number;
  rotationOffset: THREE.Euler;
}

interface OrnamentGroupProps {
  data: InstanceData[];
  progress: number;
  geometry: THREE.BufferGeometry;
}

const tempObj = new THREE.Object3D();
const tempVec = new THREE.Vector3();

// Helper to bias distribution: 75% in bottom half (0 - 0.5 normalized), 25% in top half
const getBiasedNormalizedY = () => {
  const u = Math.random();
  if (u < 0.75) {
    // Map 0 - 0.75 range to 0 - 0.5 range
    return (u / 0.75) * 0.5;
  } else {
    // Map 0.75 - 1.0 range to 0.5 - 1.0 range
    return 0.5 + ((u - 0.75) / 0.25) * 0.5;
  }
};

const OrnamentGroup: React.FC<OrnamentGroupProps> = ({ data, progress, geometry }) => {
  const meshRef = useRef<THREE.InstancedMesh>(null);

  useFrame((state) => {
    if (!meshRef.current) return;
    const time = state.clock.elapsedTime;

    data.forEach((d, i) => {
      // Lerp Position
      tempVec.lerpVectors(d.chaosPos, d.targetPos, progress);
      if (progress > 0.8) {
         tempVec.y += Math.sin(time * 2 + i) * 0.05;
      }
      tempObj.position.copy(tempVec);

      // Scale
      const currentScale = THREE.MathUtils.lerp(0, d.scale, progress);
      tempObj.scale.setScalar(currentScale > 0 ? currentScale : 0.001);

      // Rotation
      tempObj.rotation.copy(d.rotationOffset);
      tempObj.rotation.y += time * d.speed;
      tempObj.rotation.z += Math.sin(time + i) * 0.1;

      tempObj.updateMatrix();
      meshRef.current!.setMatrixAt(i, tempObj.matrix);
      meshRef.current!.setColorAt(i, d.color);
    });

    meshRef.current.instanceMatrix.needsUpdate = true;
    if (meshRef.current.instanceColor) meshRef.current.instanceColor.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[geometry, undefined, data.length]}>
      <meshStandardMaterial 
        roughness={0.2} 
        metalness={0.9} 
        emissive={new THREE.Color(0x111111)}
        toneMapped={false}
      />
    </instancedMesh>
  );
};

const Ornaments: React.FC<{ progress: number }> = ({ progress }) => {
  const { pearls, stars, hexs, hearts, spheres, octas } = useMemo(() => {
    const pearlsData: InstanceData[] = [];
    const starsData: InstanceData[] = [];
    const hexsData: InstanceData[] = [];
    const heartsData: InstanceData[] = [];
    const spheresData: InstanceData[] = [];
    const octasData: InstanceData[] = [];

    // Defined Counts
    const PEARL_LIMIT = 200; 
    // Remaining (approx 1600) distributed randomly
    
    // Max height for ornaments (exclude top 1/15th)
    // 14/15 approx 0.933. TREE_HEIGHT is 16. So max y ~ 14.93
    const EFFECTIVE_HEIGHT = TREE_HEIGHT * (14 / 15);

    for (let i = 0; i < ORNAMENT_COUNT; i++) {
      // Chaos Pos
      const r = 20 * Math.cbrt(Math.random());
      const theta = Math.random() * 2 * Math.PI;
      const phi = Math.acos(2 * Math.random() - 1);
      const chaosPos = new THREE.Vector3(
        r * Math.sin(phi) * Math.cos(theta),
        r * Math.sin(phi) * Math.sin(theta),
        r * Math.cos(phi)
      );

      let targetPos = new THREE.Vector3();
      let color = COLORS.ORNAMENT_WHITE;
      let scale = 0.3;
      let rotationOffset = new THREE.Euler(Math.random()*Math.PI, Math.random()*Math.PI, 0);

      // 1. Pearls Logic (First 200)
      if (i < PEARL_LIMIT) {
        // PEARLS - Spiral
        // Map linear index to biased Y for density control
        const u = i / PEARL_LIMIT;
        let yNorm;
        // Apply same 3/4 bottom bias to pearls so spiral is dense at bottom
        if (u < 0.75) {
            yNorm = (u / 0.75) * 0.5;
        } else {
            yNorm = 0.5 + ((u - 0.75) / 0.25) * 0.5;
        }

        const y = yNorm * EFFECTIVE_HEIGHT; // Limit height
        const spiralRadius = (TREE_RADIUS_BASE * (1 - y / TREE_HEIGHT)) + 0.4;
        const spiralAngle = y * 2; // Spiral tightness

        targetPos.set(
          spiralRadius * Math.cos(spiralAngle),
          y - TREE_HEIGHT / 2 + 2,
          spiralRadius * Math.sin(spiralAngle)
        );
        color = COLORS.ORNAMENT_WHITE;
        scale = 0.25 * (2 / 3); // Reduced to 2/3 of original size
        pearlsData.push({ chaosPos, targetPos, color, scale, speed: 0.1, rotationOffset });
      } else {
        // 2. Other Ornaments Logic (Random Scatter)
        const yNorm = getBiasedNormalizedY();
        const y = yNorm * EFFECTIVE_HEIGHT; // Limit height
        
        const coneRadiusAtY = TREE_RADIUS_BASE * (1 - y / TREE_HEIGHT);
        const angle = Math.random() * 2 * Math.PI;
        const radius = coneRadiusAtY * (0.85 + Math.random() * 0.4); // Randomize depth

        targetPos.set(
          radius * Math.cos(angle),
          y - TREE_HEIGHT / 2 + 2,
          radius * Math.sin(angle)
        );

        // Random Color Selection
        const colorRand = Math.random();
        if (colorRand < 0.33) color = COLORS.ORNAMENT_WHITE;
        else if (colorRand < 0.66) color = COLORS.ORNAMENT_BLUE;
        else color = COLORS.ORNAMENT_PINK;

        // Random Shape Selection
        const shapeRand = Math.random();
        // Weighted distribution
        if (shapeRand < 0.2) {
           // Star
           scale = 0.4;
           starsData.push({ chaosPos, targetPos, color, scale, speed: 0.5, rotationOffset });
        } else if (shapeRand < 0.4) {
           // Hex
           scale = 0.4;
           hexsData.push({ chaosPos, targetPos, color, scale, speed: 0.4, rotationOffset });
        } else if (shapeRand < 0.6) {
           // Heart
           scale = 0.3;
           heartsData.push({ chaosPos, targetPos, color, scale, speed: 0.3, rotationOffset });
        } else if (shapeRand < 0.8) {
           // Sphere Ornament (Different sizes)
           scale = (0.2 + Math.random() * 0.2) * (2 / 3); // Reduced to 2/3 of original size
           spheresData.push({ chaosPos, targetPos, color, scale, speed: 0.2, rotationOffset });
        } else {
           // Octahedron (Different sizes)
           scale = (0.2 + Math.random() * 0.25) * (2 / 3); // Reduced to 2/3 of original size
           octasData.push({ chaosPos, targetPos, color, scale, speed: 0.4, rotationOffset });
        }
      }
    }

    return { pearls: pearlsData, stars: starsData, hexs: hexsData, hearts: heartsData, spheres: spheresData, octas: octasData };
  }, []);

  return (
    <>
      <OrnamentGroup data={pearls} progress={progress} geometry={sphereGeo} />
      <OrnamentGroup data={stars} progress={progress} geometry={starGeo} />
      <OrnamentGroup data={hexs} progress={progress} geometry={hexGeo} />
      <OrnamentGroup data={hearts} progress={progress} geometry={heartGeo} />
      <OrnamentGroup data={spheres} progress={progress} geometry={sphereGeo} />
      <OrnamentGroup data={octas} progress={progress} geometry={octaGeo} />
    </>
  );
};

export default Ornaments;