const { ipcMain } = require('electron');
const { crearVenta, getVenta, getInvoices } = require('../controller/ventas_controller');

const registroVentasIPC = () => {
    ipcMain.handle('venta:crear', (_, datos) => getVenta(crearVenta(datos)));
    ipcMain.handle('venta:get', (_, id) => getVenta(id));
    ipcMain.handle('invoices:getAll', (event, datos) => {
        return getInvoices(datos);
    });
};

module.exports = { registroVentasIPC };