const { app, BrowserWindow, dialog } = require('electron');
const path = require('path');
const { autoUpdater } = require('electron-updater');
const { startServer } = require('../backend/server')

const { registroProductosIPC } = require('../backend/ipc/productos_ipc');
const { registroClientesIPC } = require('../backend/ipc/clientes_ipc');
const { registroFormaPagoIPC } = require('../backend/ipc/formapago_ipc');
const { registroVentasIPC } = require('../backend/ipc/ventas_ipc');
const { registroTurnosIPC } = require('../backend/ipc/turnos_ipc');
const { registroConfigEmpresaIPC } = require('../backend/ipc/configEmpresa_ipc');
const { registroRespaldoIPC } = require('../backend/ipc/respaldo_ipc');
const { registroCategoriasIPC } = require('../backend/ipc/categorias_ipc');
const { registroReportesIPC } = require('../backend/ipc/reportes_ipc');

const { autoRespaldo } = require('../backend/controller/respaldo_controller');


function createWindow() {

  // * RENDER BROWSER
  const win = new BrowserWindow({
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    },
    width: 1200,
    height: 800
  });

  /*
    ? CARGAR BACKEND
     -- SERVER express
     -- IPC electron
  */

  // ! Cargar server express
  startServer(win);

 // ! PRODUCTOS IPC
  registroProductosIPC();
  registroClientesIPC();
  registroFormaPagoIPC();
  registroCategoriasIPC();
  registroVentasIPC();
  registroTurnosIPC();
  registroConfigEmpresaIPC();
  registroRespaldoIPC();
  registroReportesIPC();

  /*
    ? CIERRE CARGAR BACKEND
     -- SERVER express
     -- IPC electron
  */

  // * PREDETERMINADO ELECTRON
  const isDev = !app.isPackaged;
  win.removeMenu()

  if (isDev) {
    win.loadURL('http://localhost:5173');
  } else {
    win.loadFile(path.join(__dirname, '../frontend/dist/index.html'));
  }

  // * DEV TOOLS
  if (!app.isPackaged) win.webContents.openDevTools();
}

app.whenReady().then(() => {
  createWindow();
  autoRespaldo();

if (app.isPackaged) {
  autoUpdater.logger = console;
  autoUpdater.on('error', e => console.error('Updater:', e));
  autoUpdater.on('update-downloaded', async (info) => {
    const r = await dialog.showMessageBox({
      type: 'info',
      buttons: ['Reiniciar ahora', 'Después'],
      defaultId: 0,
      title: 'Actualización lista',
      message: `AlphimaPos ${info.version} está lista para instalarse.`,
    });
    if (r.response === 0) autoUpdater.quitAndInstall();
  });
  autoUpdater.checkForUpdates().catch(e => console.error('Actualización:', e.message));
}

});