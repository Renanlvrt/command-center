import React from 'react';

const PanicSector: React.FC = () => {
  return (
    <div className="w-full flex justify-center py-4 border-t border-white/5 bg-gradient-to-t from-red-500/10 to-transparent">
      <button 
        className="px-6 py-2 rounded-full border border-red-500/30 text-red-500 text-xs font-bold tracking-[0.2em] shadow-[0_0_15px_rgba(239,68,68,0.2)] hover:shadow-[0_0_20px_rgba(239,68,68,0.5)] hover:bg-red-500/10 transition-all uppercase"
      >
        Panic Revert
      </button>
    </div>
  );
};

export default PanicSector;
