import { app, BrowserWindow } from 'electron';
import { fork } from 'node:child_process';
import path from 'node:path';

const PORT = 3000;
let mainWindow = null;
let serverProcess = null;

function getServerPath() {
  if (app.isPackaged) {
    return path.join(process.resourcesPath, 'server.cjs');
  }

  return path.join(app.getAppPath(), 'server.cjs');
}

function startServer() {
  const serverPath = getServerPath();

  serverProcess = fork(serverPath, [], {
    env: {
      ...process.env,
      NODE_ENV: 'production',
      PORT: String(PORT)
    },
    stdio: 'inherit'
  });

  serverProcess.on('error', (error) => {
    console.error('Erro ao iniciar servidor:', error);
  });

  serverProcess.on('exit', (code) => {
    console.log('Servidor encerrado:', code);
  });
}

async function waitForServer() {
  for (let i = 0; i < 60; i++) {
    try {
      const response = await fetch(
        `http://127.0.0.1:${PORT}/api/network/info`
      );

      if (response.ok) return true;
    } catch {
      // Aguarda o servidor iniciar
    }

    await new Promise(resolve => setTimeout(resolve, 500));
  }

  throw new Error('O servidor não iniciou a tempo.');
}

async function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 850,
    minWidth: 900,
    minHeight: 600,
    show: false,
    autoHideMenuBar: true,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true
    }
  });

  try {
    await waitForServer();
    await mainWindow.loadURL(`http://127.0.0.1:${PORT}`);
    mainWindow.show();
  } catch (error) {
    console.error(error);
    app.quit();
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(async () => {
  startServer();
  await createWindow();
});

app.on('window-all-closed', () => {
  app.quit();
});

app.on('before-quit', () => {
  if (serverProcess && !serverProcess.killed) {
    serverProcess.kill();
  }
});
