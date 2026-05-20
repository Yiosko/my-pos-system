const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
    // productos
    getProducts: () => ipcRenderer.invoke('product:getAll'),

    //barcode
    onBarcode: (callback) => {
        ipcRenderer.on('barcode_scanner', (_, data) => {
            callback(data);
        })
    }
    
});