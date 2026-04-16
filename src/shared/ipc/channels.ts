export const IPC_CHANNELS = {
  TELEMETRY_UPDATE: 'telemetry-update',
  APPROVAL_REQUEST: 'approval-request',
  APPROVAL_RESPONSE: 'approval-response',
  PANIC_TRIGGERED: 'panic-triggered',
  SUBMIT_PROMPT: 'submit-prompt'
};

export interface PromptPayload {
  text: string;
  imagePath?: string; 
  targetId: string;
  engine: 'antigravity' | 'copilot' | 'llamatest';
  model: string;
}

export interface TelemetryPayload {
  tokensSpent: number;
  agents: Array<{
    id: string;
    role: string;
    status: 'idle' | 'active' | 'throttled';
    cpu: number;
    memory: number;
  }>;
}

export interface ApprovalPayload {
  planId: string;
  planText: string;
  timeoutMs: number;
}
