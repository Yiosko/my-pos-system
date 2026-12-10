const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
    // productos
    getProducts: () => ipcRenderer.invoke('product:getAll'),
    updateProduct: (id, data) => ipcRenderer.invoke('products:update', id, data),
    deleteProduct: (id) => ipcRenderer.invoke('products:delete', id),
    createProduct: (data) => ipcRenderer.invoke('products:create', data),
    // clientes
    getCustomers: () => ipcRenderer.invoke('customers:getAll'),
    createCustomer: (data) => ipcRenderer.invoke('customers:create', data),
    updateCustomer: (id, data) => ipcRenderer.invoke('customers:update', id, data),
    deleteCustomer: (id) => ipcRenderer.invoke('customers:delete', id),

    // turnos
    getTurno:    ()      => ipcRenderer.invoke('turno:get'),
    abrirTurno:  (datos) => ipcRenderer.invoke('turno:abrir', datos),
    cerrarTurno: (datos) => ipcRenderer.invoke('turno:cerrar', datos),
    getTurnoById: (id) => ipcRenderer.invoke('turno:getById', id),
    getTurnoAll: (datos) => ipcRenderer.invoke('turno:getAll', datos),

    // formas pago
    getPayments: () => ipcRenderer.invoke('payments:getAll'),

    // ventas
    crearVenta: (datos) => ipcRenderer.invoke('venta:crear', datos),
    getInvoices: (datos) => ipcRenderer.invoke('invoices:getAll', datos),
    getInvoice: (id) => ipcRenderer.invoke('venta:get', id),

    // config empresa
    getConfig: ()      => ipcRenderer.invoke('config:get'),
    setConfig: (datos) => ipcRenderer.invoke('config:set', datos),

    //barcode
    onBarcode: (callback) => {
        ipcRenderer.on('barcode_scanner', (_, data) => {
            callback(data);
        })
    }
    
});