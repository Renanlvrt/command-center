import React, { useEffect, useState } from 'react';

interface ApprovalGateProps {
  plan: string;
  onResolve: (approved: boolean) => void;
}

const ApprovalGate: React.FC<ApprovalGateProps> = ({ plan, onResolve }) => {
  const [timeLeft, setTimeLeft] = useState(100);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          onResolve(false); // auto-reject on timeout
          return 0;
        }
        return prev - 1;
      });
    }, 100); // 10 seconds total

    return () => clearInterval(timer);
  }, [onResolve]);

  return (
    <div className="p-4 rounded-xl bg-obsidian border border-gold-500/30 shadow-[0_0_20px_rgba(245,158,11,0.15)] relative overflow-hidden">
      <div className="flex justify-between items-center mb-3">
        <h3 className="text-gold-400 text-sm font-semibold tracking-wide">Action Required</h3>
        
        {/* Countdown Ring */}
        <div className="w-8 h-8 rounded-full border-2 border-white/10 flex items-center justify-center relative">
          <svg className="absolute inset-0 w-full h-full -rotate-90">
            <circle cx="14" cy="14" r="14" fill="none" stroke="currentColor" strokeWidth="2" className="text-gold-400 transition-all duration-100" strokeDasharray="88" strokeDashoffset={`${88 - (timeLeft / 100) * 88}`} />
          </svg>
          <span className="text-[10px] font-mono text-ivory">{Math.ceil(timeLeft / 10)}</span>
        </div>
      </div>

      <p className="text-sm text-stone-300 leading-relaxed mb-4 break-words">{plan}</p>

      <div className="flex gap-2 flex-wrap sm:flex-nowrap">
        <button 
          onClick={() => onResolve(false)}
          className="flex-1 min-w-[80px] py-2 text-xs font-semibold text-red-400 bg-red-400/10 hover:bg-red-400/20 rounded border border-red-400/20 transition-colors"
        >
          REJECT
        </button>
        <button 
          onClick={() => onResolve(true)}
          className="flex-1 min-w-[80px] py-2 text-xs font-semibold text-green-400 bg-green-400/10 hover:bg-green-400/20 rounded border border-green-400/20 transition-colors"
        >
          APPROVE
        </button>
      </div>
    </div>
  );
};

export default ApprovalGate;
