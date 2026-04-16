import React from 'react';

const MOCK_AGENTS = [
  { id: 1, role: 'Frontend Manager', status: 'active', cpu: 45, memory: 60, summary: 'Secured Electron React Hooks. Established Tailwind boundaries.', checkpoint: '[9F4A2]' },
  { id: 2, role: 'Orchestrator Backend', status: 'idle', cpu: 12, memory: 35, summary: 'Threaded dual-pipeline shell processors. Engaged Phase-B visual data structures.', checkpoint: '[C2B81]' },
  { id: 3, role: 'IPC Backbone', status: 'throttled', cpu: 89, memory: 80, summary: 'Ripped out rate-limited IPC arrays to enforce solid Native bounds.', checkpoint: '[3E1F9]' },
];

const AgentList: React.FC = () => {
  return (
    <div className="flex flex-col gap-3">
      <h2 className="text-xs text-stone-400 uppercase tracking-wider mb-1 font-semibold">Active Nodes</h2>
      
      {MOCK_AGENTS.map((agent) => (
        <div key={agent.id} className="flex items-center justify-between p-3 rounded-lg bg-white/5 border border-white/5 hover:bg-white/10 transition-colors">
          <div className="flex items-center gap-3 overflow-hidden pr-2">
            {/* Status LED */}
            <div className={`w-2 h-2 rounded-full shrink-0 ${
              agent.status === 'active' ? 'bg-gold-400 shadow-[0_0_8px_rgba(245,158,11,0.8)] animate-pulse' :
              agent.status === 'throttled' ? 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.8)]' : 
              'bg-stone-500'
            }`} />
            
            {/* Text Information Container */}
            <div className="flex flex-col overflow-hidden">
              <div className="flex items-center gap-2">
                <span className="font-sans text-sm text-ivory/90 truncate">{agent.role}</span>
                <span className="px-1.5 py-0.5 rounded bg-black/40 border border-white/10 text-[10px] text-gold/70 font-mono tracking-widest shrink-0">
                  {agent.checkpoint}
                </span>
              </div>
              <span className="text-[11px] text-white/40 truncate mt-0.5" title={agent.summary}>
                {agent.summary}
              </span>
            </div>
          </div>
          
          {/* Mock Sparklines */}
          <div className="flex gap-2 opacity-70">
            <div className="flex flex-col gap-1 items-end">
              <div className="w-8 h-1 bg-white/10 rounded overflow-hidden">
                <div className="h-full bg-cyan-400" style={{ width: `${agent.cpu}%` }}></div>
              </div>
              <div className="w-8 h-1 bg-white/10 rounded overflow-hidden">
                <div className="h-full bg-violet-400" style={{ width: `${agent.memory}%` }}></div>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default AgentList;
