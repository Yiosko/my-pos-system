const { ipcMain } = require('electron');
const { getConfig, setConfig } = require('../controller/configEmpresa_controller');

function registroConfigEmpresaIPC(){
    ipcMain.handle('config:get', () => {
        return getConfig();
    })

    ipcMain.handle('config:set', (event, datos) => {
        return setConfig(datos);
    })
}

module.exports = { registroConfigEmpresaIPC }