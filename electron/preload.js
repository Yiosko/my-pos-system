const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
    // productos
    getProducts: () => ipcRenderer.invoke('product:getAll'),

    // clientes
    getCustomers: () => ipcRenderer.invoke('customers:getAll'),

    //formas pago
    getPayments: () => ipcRenderer.invoke('payments:getAll'),

    //barcode
    onBarcode: (callback) => {
        ipcRenderer.on('barcode_scanner', (_, data) => {
            callback(data);
        })
    }
    
});