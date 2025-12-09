import React, { useState } from 'react';
import { BLESSINGS, COLORS } from '../constants';

const BlessingCard: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [currentBlessing, setCurrentBlessing] = useState("");

  const handleOpen = () => {
    const random = BLESSINGS[Math.floor(Math.random() * BLESSINGS.length)];
    setCurrentBlessing(random);
    setIsOpen(true);
  };

  if (!isOpen) {
    return (
      <button 
        onClick={handleOpen}
        className="absolute bottom-10 right-10 z-50 px-6 py-3 rounded-full font-serif text-lg shadow-lg transition-transform hover:scale-105 active:scale-95"
        style={{ backgroundColor: COLORS.UI_PINK, color: COLORS.UI_BLACK }}
      >
        Receive Blessing ❤️
      </button>
    );
  }

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div 
        className="relative max-w-sm w-full p-8 rounded-3xl text-center shadow-2xl transform transition-all animate-[fadeIn_0.5s_ease-out]"
        style={{ backgroundColor: COLORS.UI_PINK, color: COLORS.UI_BLACK }}
      >
        <h3 className="text-2xl font-bold mb-4 font-serif">A Gift For You</h3>
        <p className="text-xl mb-8 leading-relaxed font-serif italic">
          "{currentBlessing}"
        </p>
        <button 
          onClick={() => setIsOpen(false)}
          className="px-6 py-2 rounded-full border border-black/20 hover:bg-black/5 transition-colors"
        >
          Close
        </button>
      </div>
    </div>
  );
};

export default BlessingCard;