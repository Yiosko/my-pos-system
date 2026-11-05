const { ipcMain } = require("electron");
const {getPayments} = require('../controller/formapago_controller');

const registroFormaPagoIPC = () => {
    ipcMain.handle('payments:getAll', () => {
        return getPayments();
    })
}

module.exports = { registroFormaPagoIPC }