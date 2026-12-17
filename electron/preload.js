const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {

    // productos
    getProducts: () => ipcRenderer.invoke('product:getAll'),
    generarCodigo: () => ipcRenderer.invoke('barcode:generar'),
    updateProduct: (id, data) => ipcRenderer.invoke('products:update', id, data),
    deleteProduct: (id) => ipcRenderer.invoke('products:delete', id),
    createProduct: (data) => ipcRenderer.invoke('products:create', data),
    getProductsPage: (opts) => ipcRenderer.invoke('products:page', opts),
    getProductByBarcode: (code) => ipcRenderer.invoke('products:byBarCode', code),
    getVariantes: (productoId) => ipcRenderer.invoke('variants:get', productoId),

    // clientes
    getCustomers: () => ipcRenderer.invoke('customers:getAll'),
    createCustomer: (data) => ipcRenderer.invoke('customers:create', data),
    updateCustomer: (id, data) => ipcRenderer.invoke('customers:update', id, data),
    deleteCustomer: (id) => ipcRenderer.invoke('customers:delete', id),
    getCustomersPage: (opts) => ipcRenderer.invoke('customers:page', opts),

    // turnos
    getTurno:    ()      => ipcRenderer.invoke('turno:get'),
    abrirTurno:  (datos) => ipcRenderer.invoke('turno:abrir', datos),
    cerrarTurno: (datos) => ipcRenderer.invoke('turno:cerrar', datos),
    getTurnoById: (id) => ipcRenderer.invoke('turno:getById', id),
    getTurnoAll: (datos) => ipcRenderer.invoke('turno:getAll', datos),

    // formas pago
    getPaymentsAdmin: () => ipcRenderer.invoke('payments:getAdmin'),
    createPayment: (data) => ipcRenderer.invoke('payments:create', data),
    updatePayment: (id, data) => ipcRenderer.invoke('payments:update', id, data),
    deletePayment: (id) => ipcRenderer.invoke('payments:delete', id),

    // ventas
    crearVenta: (datos) => ipcRenderer.invoke('venta:crear', datos),
    getInvoices: (datos) => ipcRenderer.invoke('invoices:getAll', datos),
    getInvoice: (id) => ipcRenderer.invoke('venta:get', id),

    // config empresa
    getConfig: ()      => ipcRenderer.invoke('config:get'),
    setConfig: (datos) => ipcRenderer.invoke('config:set', datos),
    bienvenidaPendiente: () => ipcRenderer.invoke('bienvenida:estado'),
    completarBienvenida: () => ipcRenderer.invoke('bienvenida:completar'),

    //barcode
    onBarcode: (callback) => {
        const handler = (_, code) => callback(code);
        ipcRenderer.on('barcode_scanner', handler);
        return () => ipcRenderer.removeListener('barcode_scanner', handler);
    },

    // respaldos
    crearRespaldo:         () => ipcRenderer.invoke('backup:crear'),
    restaurarRespaldo:     () => ipcRenderer.invoke('backup:restaurar'),
    infoRespaldos:         () => ipcRenderer.invoke('backup:info'),
    abrirCarpetaRespaldos: () => ipcRenderer.invoke('backup:abrirCarpeta'),

    // Categorias
    getCategorias: () => ipcRenderer.invoke('categories:getAll'),
    crearCategoria: (nombre) => ipcRenderer.invoke('categories:create', nombre),
    renombrarCategoria: (id, nombre) => ipcRenderer.invoke('categories:rename', id, nombre),
    eliminarCategoria: (id) => ipcRenderer.invoke('categories:delete', id),

    // Reportes
    getDiagnostico: (rango) => ipcRenderer.invoke('reportes:diagnostico', rango),
    getPrescriptiva: () => ipcRenderer.invoke('reportes:prescriptiva'),
    exportarVentas: (rango) => ipcRenderer.invoke('reportes:exportarVentas', rango),
    exportarInventario: (rango) => ipcRenderer.invoke('reportes:exportarInventario', rango),
    
});