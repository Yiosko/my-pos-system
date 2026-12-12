const { ipcMain } = require("electron");
const { getProducts, createProduct, updateProduct, deleteProduct, getProductsPage, getProductByBarcode } = require('../controller/productos_controller');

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

    ipcMain.handle('products:page', (event, opts) => {
        return getProductsPage(opts);
    })

    ipcMain.handle('products:byBarCode', (event, code) => {
        return getProductByBarcode(code);
    })
}

module.exports = { registroProductosIPC }