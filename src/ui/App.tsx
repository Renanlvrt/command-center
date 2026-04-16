import React, { useState } from 'react';
import Odometer from './components/Odometer';
import AgentList from './components/AgentList';
import ApprovalGate from './components/ApprovalGate';
import PanicSector from './components/PanicSector';
import PromptConsole from './components/PromptConsole';

const App: React.FC = () => {
  // Mock State for visual representation. Will wire to IPC later.
  const [tokensSpent] = useState(14.82);
  const [planPending, setPlanPending] = useState(true);

  return (
    <div className="flex flex-col h-screen w-full bg-obsidian-glass backdrop-blur-3xl border-l border-white/5 shadow-2xl relative select-none">
      
      {/* Draggable Header */}
      <div className="drag-region shrink-0 h-12 w-full flex items-center justify-center border-b border-white/5 bg-gradient-to-r from-transparent via-white/5 to-transparent">
        <h1 className="text-ivory font-semibold text-sm tracking-widest uppercase">Claude Sentry</h1>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto px-4 py-6 flex flex-col gap-6 no-drag">
        {/* Token Odometer */}
        <Odometer spent={tokensSpent} />

        {/* The Workforce */}
        <AgentList />

        {/* Approval Gate Overlay - Displays inline when needed */}
        {planPending && (
          <ApprovalGate 
            plan="Execution of React UI implementation complete. Awaiting clearance to inject IPC bridge layers." 
            onResolve={() => setPlanPending(false)} 
          />
        )}
      </div>

      {/* Interactive Command & Panic Console at bottom */}
      <div className="flex flex-col gap-2 p-4 pt-0 shrink-0">
        <PromptConsole />
        <PanicSector />
      </div>

    </div>
  );
};

export default App;
