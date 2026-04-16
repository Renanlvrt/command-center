import { contextBridge, ipcRenderer } from 'electron';
import { IPC_CHANNELS, TelemetryPayload, ApprovalPayload, PromptPayload } from '../shared/ipc/channels';

contextBridge.exposeInMainWorld('sentryAPI', {
  onTelemetryUpdate: (callback: (data: TelemetryPayload) => void) => 
    ipcRenderer.on(IPC_CHANNELS.TELEMETRY_UPDATE, (_event, data) => callback(data)),
    
  onApprovalRequest: (callback: (data: ApprovalPayload) => void) => 
    ipcRenderer.on(IPC_CHANNELS.APPROVAL_REQUEST, (_event, data) => callback(data)),

  sendApprovalResponse: (planId: string, approved: boolean) => 
    ipcRenderer.invoke(IPC_CHANNELS.APPROVAL_RESPONSE, planId, approved),
    
  triggerPanic: () => 
    ipcRenderer.invoke(IPC_CHANNELS.PANIC_TRIGGERED),

  submitPrompt: (data: PromptPayload) => 
    ipcRenderer.invoke(IPC_CHANNELS.SUBMIT_PROMPT, data)
});
