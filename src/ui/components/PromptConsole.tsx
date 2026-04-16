import React, { useState } from 'react';

declare global {
  interface Window {
    sentryAPI: {
      submitPrompt: (payload: {
        text: string;
        targetId: string;
        engine: string;
        model: string;
        imagePath?: string;
      }) => Promise<void>;
    };
    _sentry_img_preview: string;
  }
}

const ENGINES = [
  { id: 'antigravity', name: 'Antigravity CLI' },
  { id: 'copilot', name: 'Copilot CLI' },
  { id: 'llamatest', name: 'Llama Dry-Run' }
];

const MODELS = [
  { id: 'gemini-1.5-pro', name: 'Gemini 1.5 Pro' },
  { id: 'claude-3-5-sonnet', name: 'Claude 3.5 Sonnet' },
  { id: 'gpt-4o', name: 'GPT-4o' }
];

const TARGETS = [
  { id: 'root', name: 'Director', path: './' },
  { id: 'frontend', name: 'UI Node', path: './src/ui/' },
  { id: 'backend', name: 'Core Node', path: './src/core/' }
];

const PromptConsole: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [selectedEngine, setSelectedEngine] = useState(ENGINES[0].id);
  const [selectedModel, setSelectedModel] = useState(MODELS[0].id);
  const [selectedTarget, setSelectedTarget] = useState(TARGETS[0].id);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const [isThinking, setIsThinking] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || isThinking) return;
    
    // reach the globally exposed API context bridge securely
    const sentryAPI = window.sentryAPI;
    
    if (!sentryAPI) {
      console.warn("CRITICAL: sentryAPI is undefined. Sentry must be run natively inside Electron. Bypassing payload:", { prompt, engine: selectedEngine, model: selectedModel, target: selectedTarget, file: selectedFile?.name });
      alert("Execution Blocked: Electron Native Bridge not detected. Are you running this in a web browser? Please run Sentry via its desktop application (npm run dev).");
      return;
    }

    setIsThinking(true);
    console.log("Submitting prompt:", { prompt, engine: selectedEngine, model: selectedModel, target: selectedTarget, file: selectedFile?.name });

    try {
      await sentryAPI.submitPrompt({
        text: prompt,
        targetId: selectedTarget,
        engine: selectedEngine,
        model: selectedModel,
        imagePath: selectedFile ? (selectedFile as unknown as { path: string }).path : undefined
      });
    } catch (err) {
      console.error("Agent execution returned error:", err);
    } finally {
      setIsThinking(false);
      setPrompt('');
      setSelectedFile(null);
      // Revoke the object URL to prevent memory leaks
      if (selectedFile) {
         const url = window._sentry_img_preview;
         if (url) URL.revokeObjectURL(url);
      }
    }
  };

  return (
    <div className="flex flex-col gap-2 p-3 mt-4 border-t border-white/10 bg-black/20 rounded-xl no-drag">
      
      {/* Settings Row */}
      <div className="flex items-center justify-between gap-2 text-xs text-silver">
        <select 
          className="bg-transparent border border-white/10 rounded px-2 py-1 outline-none text-gold/80 hover:text-gold transition-colors cursor-pointer flex-1 text-center"
          value={selectedEngine}
          onChange={(e) => setSelectedEngine(e.target.value)}
        >
          {ENGINES.map(engine => (
            <option key={engine.id} value={engine.id} className="bg-obsidian-glass text-ivory">{engine.name}</option>
          ))}
        </select>

        <span className="text-white/30 hidden sm:inline px-1">→</span>

        <select 
          className="bg-transparent border border-white/10 rounded px-2 py-1 outline-none text-gold/80 hover:text-gold transition-colors cursor-pointer flex-1 text-center"
          value={selectedModel}
          onChange={(e) => setSelectedModel(e.target.value)}
        >
          {MODELS.map(model => (
            <option key={model.id} value={model.id} className="bg-obsidian-glass text-ivory">{model.name}</option>
          ))}
        </select>

        <span className="text-white/30 hidden sm:inline px-1">@</span>

        <select 
          className="bg-transparent border border-white/10 rounded px-2 py-1 outline-none text-gold/80 hover:text-gold transition-colors cursor-pointer flex-1 text-center"
          value={selectedTarget}
          onChange={(e) => setSelectedTarget(e.target.value)}
        >
          {TARGETS.map(target => (
            <option key={target.id} value={target.id} className="bg-obsidian-glass text-ivory">{target.name} ({target.path})</option>
          ))}
        </select>
      </div>

      {/* Input Row */}
      <form onSubmit={handleSubmit} className="flex gap-2 items-end relative">
        <label className={`relative cursor-pointer group shrink-0 mb-1 ml-1 ${selectedFile ? 'text-gold' : 'text-white/40 group-hover:text-ivory'} transition-colors`} title="Attach Image for Vision Analysis">
          <input 
            type="file" 
            className="hidden" 
            accept="image/*" 
            onChange={(e) => {
              const file = e.target.files && e.target.files.length > 0 ? e.target.files[0] : null;
              setSelectedFile(file);
              if (file) {
                const url = URL.createObjectURL(file);
                window._sentry_img_preview = url;
              }
            }}
          />
          {selectedFile && (
            <div className="absolute -top-12 left-0 w-10 h-10 rounded border border-gold/30 overflow-hidden shadow-glow bg-black animate-in fade-in zoom-in duration-200">
               <img 
                 src={window._sentry_img_preview} 
                 alt="Vision Target" 
                 className="w-full h-full object-cover"
               />
            </div>
          )}
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
          </svg>
          {selectedFile && (
            <div className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-gold animate-pulse shadow-glow"></div>
          )}
        </label>
        
        <textarea 
          placeholder={isThinking ? "Ollama is synthesizing architecture..." : "Issue tactical directive..."}
          disabled={isThinking}
          className={`w-full bg-white/5 border border-white/10 rounded-lg p-2 text-sm text-ivory resize-none outline-none focus:border-gold/50 focus:bg-white/10 transition-all shadow-inner h-18 ${isThinking ? 'opacity-50 cursor-wait animate-pulse' : ''}`}
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              handleSubmit(e);
            }
          }}
        />
        
        <button 
          type="submit"
          disabled={isThinking}
          className={`shrink-0 border rounded-lg p-2 mb-1 transition-all ${
            isThinking 
              ? 'bg-gold border-gold text-obsidian-glass opacity-80 cursor-wait'
              : 'bg-gold/10 hover:bg-gold border-gold/30 hover:border-gold text-gold hover:text-obsidian-glass'
          }`}
        >
          {isThinking ? (
            <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          ) : (
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
            </svg>
          )}
        </button>
      </form>

    </div>
  );
};

export default PromptConsole;
