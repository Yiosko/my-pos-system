const { ipcMain } = require('electron');
const { getConfig, setConfig, bienvenidaPendiente, completarBienvenida } = require('../controller/configEmpresa_controller');

function registroConfigEmpresaIPC(){
    ipcMain.handle('config:get', () => {
        return getConfig();
    })

    ipcMain.handle('config:set', (event, datos) => {
        return setConfig(datos);
    })

    ipcMain.handle('bienvenida:estado', () => {
        return bienvenidaPendiente();
    })

    ipcMain.handle('bienvenida:completar', () => {
        return completarBienvenida();
    })
}

module.exports = { registroConfigEmpresaIPC }