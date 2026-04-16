import React from 'react';

const MOCK_AGENTS = [
  { id: 1, role: 'Frontend Manager', status: 'active', cpu: 45, memory: 60 },
  { id: 2, role: 'React Compiler', status: 'idle', cpu: 12, memory: 35 },
  { id: 3, role: 'IPC Backbone', status: 'throttled', cpu: 89, memory: 80 },
];

const AgentList: React.FC = () => {
  return (
    <div className="flex flex-col gap-3">
      <h2 className="text-xs text-stone-400 uppercase tracking-wider mb-1 font-semibold">Active Nodes</h2>
      
      {MOCK_AGENTS.map((agent) => (
        <div key={agent.id} className="flex items-center justify-between p-3 rounded-lg bg-white/5 border border-white/5 hover:bg-white/10 transition-colors">
          <div className="flex items-center gap-3">
            {/* Status LED */}
            <div className={`w-2 h-2 rounded-full ${
              agent.status === 'active' ? 'bg-gold-400 shadow-[0_0_8px_rgba(245,158,11,0.8)] animate-pulse' :
              agent.status === 'throttled' ? 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.8)]' : 
              'bg-stone-500'
            }`} />
            <span className="font-sans text-sm text-ivory/90">{agent.role}</span>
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
