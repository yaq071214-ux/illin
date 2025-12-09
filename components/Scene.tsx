import React from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, PerspectiveCamera } from '@react-three/drei';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import * as THREE from 'three';
import Foliage from './Foliage';
import Ornaments from './Ornaments';
import Star from './Star';
import FairyDust from './FairyDust';
import Snow from './Snow';

interface SceneProps {
  progress: number;
  camOffset: { x: number; y: number };
  zoom: number;
}

const CameraRig: React.FC<{ offset: { x: number; y: number }, zoom: number }> = ({ offset, zoom }) => {
  useFrame((state) => {
    // Subtle camera movement based on hand/mouse + Zoom
    const x = offset.x * 5;
    const y = 4 + offset.y * 2;
    const z = zoom;
    
    state.camera.position.lerp(new THREE.Vector3(x, y, z), 0.05);
    state.camera.lookAt(0, 5, 0); // Look slightly higher
  });
  return null;
};

const Scene: React.FC<SceneProps> = ({ progress, camOffset, zoom }) => {
  return (
    <Canvas
      gl={{ antialias: false, toneMapping: THREE.ReinhardToneMapping, toneMappingExposure: 1.5 }}
      dpr={[1, 2]}
    >
      <PerspectiveCamera makeDefault position={[0, 4, 20]} fov={50} />
      <CameraRig offset={camOffset} zoom={zoom} />

      <color attach="background" args={['#000505']} />
      <Environment preset="lobby" />
      
      {/* Lighting */}
      <ambientLight intensity={0.2} color="#00281f" />
      
      {/* Main Lights */}
      <pointLight position={[10, 10, 10]} intensity={1} color="#e0e0e0" />
      <pointLight position={[-10, 5, 10]} intensity={0.5} color="#005533" />
      <spotLight position={[0, 20, 0]} angle={0.5} penumbra={1} intensity={2} color="#fff" />

      {/* Pink Glow Surrounding Tree */}
      <pointLight 
        position={[0, 8, 0]} 
        color="#fadadd" 
        intensity={2.0} 
        distance={25} 
        decay={1.5} 
      />

      {/* Elements */}
      <Foliage progress={progress} />
      <Ornaments progress={progress} />
      <Star progress={progress} />
      <FairyDust progress={progress} />
      <Snow />

      {/* Post Processing */}
      <EffectComposer enableNormalPass={false}>
        <Bloom 
          luminanceThreshold={0.8} 
          mipmapBlur 
          intensity={1.2} 
          radius={0.6}
        />
      </EffectComposer>
    </Canvas>
  );
};

export default Scene;