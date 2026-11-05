const { ipcMain } = require('electron');
const { getCustomers } = require('../controller/clientes_controller');

const registroClientesIPC = () => {
    ipcMain.handle('customers:getAll', () => {
        return getCustomers();
    })
}

module.exports = { registroClientesIPC }