const { ipcMain } = require("electron");
const { getProducts, createProduct, updateProduct, deleteProduct } = require('../controller/productos_controller');

const registroProductosIPC = () => {
    ipcMain.handle('product:getAll', () => {
        return getProducts();
    })

    ipcMain.handle('products:update', (event, id, data) => {
        return updateProduct(id, data);
    })

    ipcMain.handle('products:create', (event, id, data) => {
        return createProduct(id, data);
    })

    ipcMain.handle('products:delete', (event, id) => {
        return deleteProduct(id);
    })
}

module.exports = { registroProductosIPC }