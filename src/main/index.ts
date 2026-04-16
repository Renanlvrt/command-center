import { app, BrowserWindow, screen, ipcMain, globalShortcut } from 'electron';
import * as path from 'path';
import SessionOrchestrator from '../core/SessionOrchestrator';
import { IPC_CHANNELS, PromptPayload } from '../shared/ipc/channels';

// Initialize core Node instance with a 3-agent cap configuration
const orchestrator = new SessionOrchestrator({ 
  maxConcurrentSessions: 3, 
  healthCheckIntervalMs: 5000, 
  latencyAlertThresholdMs: 5000, 
  memoryTrendSampleCount: 60, 
  autoRestartOnFailure: true, 
  sessionTimeoutMs: 3600000 
});

let mainWindow: BrowserWindow | null = null;
const SIDEBAR_WIDTH = 320;

function createWindow() {
  const primaryDisplay = screen.getPrimaryDisplay();
  const { width, height } = primaryDisplay.workAreaSize;

  mainWindow = new BrowserWindow({
    width: SIDEBAR_WIDTH,
    height: height,
    x: width - SIDEBAR_WIDTH, // Stick to right edge
    y: 0,
    transparent: true,      // Ghost UI core requirement
    frame: false,           // No OS borders
    alwaysOnTop: true,      // Sentry must overlay everything
    resizable: false,
    webPreferences: {
      preload: path.join(__dirname, '../preload/index.js'),
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: false, // Critical: Required to allow require() inside preload script
    }
  });

  // Load React dev server in dev mode, else local file
  const startUrl = process.env.ELECTRON_START_URL || 'http://localhost:3000';
  mainWindow.loadURL(startUrl);

  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  // Magnetic Polling bounds calculation for Native Windows snapping
  const EDGE_MAGNET_THRESHOLD = 50; // pixels

  mainWindow.on('moved', () => {
    if (!mainWindow) return;
    const bounds = mainWindow.getBounds();
    let { x, y, width, height } = bounds;
    let modified = false;

    // Dynamically calculate Magnetic X-Axis Snaps across multi-monitor setups
    const currentScreen = screen.getDisplayNearestPoint({ x, y }).workArea;

    // 1. Force strict Vertical Y-Axis Lock to the CURRENT monitor
    if (y !== currentScreen.y) {
      y = currentScreen.y;
      modified = true;
    }
    
    // Resize dynamically if dragged to a monitor with different vertical resolution
    if (height !== currentScreen.height) {
      height = currentScreen.height;
      modified = true;
    }

    const minX = currentScreen.x;
    const maxX = currentScreen.x + currentScreen.width - width;

    // Proximity to Left Edge of CURRENT monitor
    if (Math.abs(x - minX) < EDGE_MAGNET_THRESHOLD) {
      x = minX;
      modified = true;
    } 
    // Proximity to Right Edge of CURRENT monitor
    else if (Math.abs(x - maxX) < EDGE_MAGNET_THRESHOLD) {
      x = maxX;
      modified = true;
    }

    if (modified) {
      mainWindow.setBounds({ x, y, width, height });
    }
  });
}

// Since we use setIgnoreMouseEvents, we need to let the renderer tell us when to intercept
app.commandLine.appendSwitch('enable-transparent-visuals');
app.commandLine.appendSwitch('disable-gpu-sandbox'); // Fix for -1073740791 Windows GPU crash
app.commandLine.appendSwitch('disable-features', 'PaintHolding'); // Fix for transparent black boxes

// Important: Sometimes transparent windows fail on windows without hardware acceleration, 
// so we don't disable it completely unless necessary.

app.whenReady().then(() => {
  // Bind IPC React Prompts -> Native Node Orchestrator
  ipcMain.handle(IPC_CHANNELS.SUBMIT_PROMPT, async (_, payload: PromptPayload) => {
    return orchestrator.submitPrompt(payload);
  });

  createWindow();

  // Register Global OS Toggle Shortcut
  const registered = globalShortcut.register('CommandOrControl+Shift+S', () => {
    if (mainWindow) {
      if (mainWindow.isVisible()) {
        mainWindow.hide();
      } else {
        mainWindow.show();
      }
    }
  });

  if (!registered) {
    console.error('Failed to register global shortcut: CommandOrControl+Shift+S');
  }

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('will-quit', () => {
  // Unregister all shortcuts when gracefully quitting
  globalShortcut.unregisterAll();
});
