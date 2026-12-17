const { ipcMain } = require("electron");
const { getProducts, createProduct, updateProduct, deleteProduct, getProductsPage, getProductByBarcode } = require('../controller/productos_controller');
const { getVariantes } = require('../controller/variantes_controller');
const { generarCodigo } = require('../controller/barcode_controller');

const registroProductosIPC = () => {
    ipcMain.handle('product:getAll', () => {
        return getProducts();
    })
    
    ipcMain.handle('barcode:generar', () => {
        return generarCodigo();
    })

    ipcMain.handle('products:update', (event, id, data) => {
        return updateProduct(id, data);
    })

    ipcMain.handle('products:create', (event, data) => {
        return createProduct(data);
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

    ipcMain.handle('variants:get', (event, productoId) => getVariantes(productoId));
}

module.exports = { registroProductosIPC }