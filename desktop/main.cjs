const { app, BrowserWindow, dialog } = require('electron');
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const SERVER_PORT = process.env.POS_SERVER_PORT || '18080';
const SERVER_URL = `http://127.0.0.1:${SERVER_PORT}`;
let backendProcess = null;

function resourcePath(...parts) {
  if (app.isPackaged) {
    return path.join(process.resourcesPath, ...parts);
  }
  return path.join(__dirname, ...parts);
}

function javaExecutable() {
  const runtimeJava = resourcePath('runtime', 'jre', 'bin', process.platform === 'win32' ? 'java.exe' : 'java');
  if (fs.existsSync(runtimeJava)) {
    return runtimeJava;
  }
  return 'java';
}

function backendJarPath() {
  return resourcePath('resources', 'backend', 'coffee-pos-0.0.1-SNAPSHOT.jar');
}

function startBackend() {
  const jarPath = backendJarPath();
  if (!fs.existsSync(jarPath)) {
    throw new Error(`Backend jar not found: ${jarPath}`);
  }

  const dataDir = path.join(app.getPath('userData'), 'data');
  fs.mkdirSync(dataDir, { recursive: true });

  backendProcess = spawn(javaExecutable(), ['-jar', jarPath], {
    env: {
      ...process.env,
      SPRING_PROFILES_ACTIVE: 'desktop',
      POS_SERVER_PORT: SERVER_PORT,
      POS_DATA_DIR: dataDir,
    },
    windowsHide: true,
    stdio: app.isPackaged ? 'ignore' : 'inherit',
  });

  backendProcess.on('exit', (code) => {
    if (code !== 0 && code !== null) {
      console.error(`Backend exited with code ${code}`);
    }
  });
}

async function waitForServer(timeoutMs = 45000) {
  const startedAt = Date.now();
  while (Date.now() - startedAt < timeoutMs) {
    try {
      const response = await fetch(`${SERVER_URL}/api`);
      if (response.ok) {
        return;
      }
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 600));
    }
  }
  throw new Error('Backend did not start in time.');
}

async function createWindow() {
  const window = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 1100,
    minHeight: 720,
    title: 'Maison Cafe POS',
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  await window.loadURL(SERVER_URL);
}

app.whenReady().then(async () => {
  try {
    startBackend();
    await waitForServer();
    await createWindow();
  } catch (error) {
    dialog.showErrorBox('Maison Cafe POS failed to start', error instanceof Error ? error.message : String(error));
    app.quit();
  }
});

app.on('window-all-closed', () => {
  app.quit();
});

app.on('before-quit', () => {
  if (backendProcess && !backendProcess.killed) {
    backendProcess.kill();
  }
});
