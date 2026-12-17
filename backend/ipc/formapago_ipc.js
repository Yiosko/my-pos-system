const { ipcMain } = require("electron");
const { getPayments, getPaymentsAdmin, crearPago, actualizarPago, eliminarPago } = require('../controller/formapago_controller');

const registroFormaPagoIPC = () => {
    ipcMain.handle('payments:getAll', () => {
        return getPayments();
    })

    ipcMain.handle('payments:getAdmin', () => {
        return getPaymentsAdmin();
    })

    ipcMain.handle('payments:create', (event, data) => {
        return crearPago(data);
    })

    ipcMain.handle('payments:update', (event, id, data) => {
        return actualizarPago(id, data);
    })

    ipcMain.handle('payments:delete', (event, id) => {
        return eliminarPago(id);
    })
}

module.exports = { registroFormaPagoIPC }