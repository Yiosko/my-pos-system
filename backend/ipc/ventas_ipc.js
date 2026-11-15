const { ipcMain } = require('electron');
const { crearVenta, getVenta } = require('../controller/ventas_controller');

const registroVentasIPC = () => {
    ipcMain.handle('venta:crear', (_, datos) => getVenta(crearVenta(datos)));
};

module.exports = { registroVentasIPC };