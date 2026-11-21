const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
    // productos
    getProducts: () => ipcRenderer.invoke('product:getAll'),
    updateProduct: (id, data) => ipcRenderer.invoke('products:update', id, data),
    deleteProduct: (id) => ipcRenderer.invoke('products:delete', id),
    createProduct: (data) => ipcRenderer.invoke('products:create', data),
    // clientes
    getCustomers: () => ipcRenderer.invoke('customers:getAll'),

    // formas pago
    getPayments: () => ipcRenderer.invoke('payments:getAll'),

    // ventas
    crearVenta: (datos) => ipcRenderer.invoke('venta:crear', datos),

    //barcode
    onBarcode: (callback) => {
        ipcRenderer.on('barcode_scanner', (_, data) => {
            callback(data);
        })
    }
    
});