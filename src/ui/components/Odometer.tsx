import React from 'react';

interface OdometerProps {
  spent: number;
}

const Odometer: React.FC<OdometerProps> = ({ spent }) => {
  return (
    <div className="flex flex-col items-center justify-center py-4 border border-white/5 bg-white/5 rounded-xl shadow-inner relative overflow-hidden group">
      {/* Subtle background glow */}
      <div className="absolute inset-0 bg-gold-400 opacity-0 group-hover:opacity-10 transition-opacity duration-700 blur-xl"></div>
      
      <span className="text-xs text-stone-400 font-sans tracking-widest uppercase mb-1 z-10">Tally</span>
      <div className="font-mono text-3xl font-bold text-gold-400 drop-shadow-[0_0_10px_rgba(245,158,11,0.5)] z-10">
        ${spent.toFixed(2)}
      </div>
    </div>
  );
};

export default Odometer;
