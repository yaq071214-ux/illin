import React, { useState, useEffect, useRef } from 'react';
import Scene from './components/Scene';
import BlessingCard from './components/BlessingCard';
import * as THREE from 'three';

const App: React.FC = () => {
  // progress: 0 = Chaos, 1 = Formed
  const [progress, setProgress] = useState(0); 
  // targetProgress controls the lerp direction
  const targetProgress = useRef(1); 
  
  const [camOffset, setCamOffset] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(20); // Default Z distance

  // Update loop for smooth interpolation
  useEffect(() => {
    let animationFrame: number;
    const animate = () => {
      setProgress(prev => THREE.MathUtils.lerp(prev, targetProgress.current, 0.05));
      animationFrame = requestAnimationFrame(animate);
    };
    animate();
    return () => cancelAnimationFrame(animationFrame);
  }, []);

  const handleMouseMove = (e: React.MouseEvent) => {
    const x = (e.clientX / window.innerWidth) * 2 - 1;
    const y = -(e.clientY / window.innerHeight) * 2 + 1;
    setCamOffset({ x: x * 0.5, y: y * 0.5 });
  };

  const handleMouseDown = () => {
     targetProgress.current = 0; // Unleash on click/hold
  };

  const handleMouseUp = () => {
     targetProgress.current = 1; // Reform on release
  };

  const handleWheel = (e: React.WheelEvent) => {
    setZoom(prev => {
      const newZoom = prev + e.deltaY * 0.01;
      return Math.max(10, Math.min(35, newZoom)); // Clamp zoom
    });
  };

  return (
    <div 
      className="w-full h-screen relative bg-black"
      onMouseMove={handleMouseMove}
      onMouseDown={handleMouseDown}
      onMouseUp={handleMouseUp}
      onTouchStart={handleMouseDown}
      onTouchEnd={handleMouseUp}
      onWheel={handleWheel}
    >
      {/* 3D Scene */}
      <Scene progress={progress} camOffset={camOffset} zoom={zoom} />

      {/* Hidden Message when Scattered */}
      <div 
        className="absolute inset-0 flex items-center justify-center pointer-events-none transition-opacity duration-700 ease-in-out"
        // Opacity logic: Visible at 0 (Chaos), fades out quickly as it starts forming (progress > 0.3)
        style={{ opacity: progress < 0.5 ? (1 - progress * 2) : 0 }} 
      >
        <h1 className="text-white text-3xl md:text-5xl font-serif font-light tracking-wider drop-shadow-[0_0_10px_rgba(255,255,255,0.8)] text-center px-4">
          今年下雪我陪你一起过，好吗？
        </h1>
      </div>

      {/* UI Overlay - Top Right Hint Only */}
      <div className="absolute top-0 right-0 p-6 pointer-events-none">
        <div className="text-white/30 text-[10px] text-right font-serif">
            Hold Click to Unleash. Release to Form.<br/>
            Scroll to Zoom.
        </div>
      </div>

      <BlessingCard />
    </div>
  );
};

export default App;