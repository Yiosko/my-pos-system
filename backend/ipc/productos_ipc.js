const { ipcMain } = require("electron");
const { getProducts, createProducts } = require('../controller/productos_controller');

const registroProductosIPC = () => {
    ipcMain.handle('product:getAll', () => {
        return getProducts();
    })

    ipcMain.handle('products:create', (event, data) => {
        return createProducts(data);
    })
}

module.exports = { registroProductosIPC }