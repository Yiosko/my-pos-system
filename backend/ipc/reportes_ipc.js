const { ipcMain, dialog, BrowserWindow, shell, app } = require('electron');
const path = require('path');
const { diagnostico, prescriptiva } = require('../controller/reportes_controller');
const { exportarVentas, exportarInventario } = require('../controller/excel_controller');

const hoy = () => new Date().toISOString().slice(0, 10);

async function guardarExcel(event, titulo, nombre, generar) {
    const win = BrowserWindow.fromWebContents(event.sender);
    const { canceled, filePath } = await dialog.showSaveDialog(win, {
        title: titulo,
        defaultPath: path.join(app.getPath('documents'), `${nombre}_${hoy()}.xlsx`),
        filters: [{ name: 'Excel', extensions: ['xlsx'] }],
    });
    if (canceled || !filePath) return { cancelado: true };
    await generar(filePath);
    shell.showItemInFolder(filePath);
    return { ok: true, ruta: filePath };
}

const registroReportesIPC = () => {

    ipcMain.handle('reportes:diagnostico', (event, rango) => { 
        return diagnostico(rango)
    })

    ipcMain.handle('reportes:prescriptiva', () => { 
        return prescriptiva()
    })
    ipcMain.handle('reportes:exportarVentas', (event, rango) => {
        return guardarExcel(event, 'Guardar reporte de ventas', 'Ventas', (ruta) => exportarVentas(rango, ruta))
    });
    ipcMain.handle('reportes:exportarInventario', (event, rango) => {
        return guardarExcel(event, 'Guardar inventario y kardex', 'Inventario_Kardex', (ruta) => exportarInventario(rango, ruta))}
    );

};

module.exports = { registroReportesIPC };