const { ipcMain } = require('electron');
const { getCustomers, createCustomer, updateCustomer, deleteCustomer, getCustomersPage } = require('../controller/clientes_controller');

const registroClientesIPC = () => {
    ipcMain.handle('customers:getAll', () => {
        return getCustomers();
    })

    ipcMain.handle('customers:create', (event, data) => {
        return createCustomer(data);
    })

    ipcMain.handle('customers:update', (event, id, data) => {
        return updateCustomer(id, data);
    })

    ipcMain.handle('customers:delete', (event, id) => {
        return deleteCustomer(id);
    })

    ipcMain.handle('customers:page', (event, opts) => {
        return getCustomersPage(opts);
    })
}

module.exports = { registroClientesIPC }