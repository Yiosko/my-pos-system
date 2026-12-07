// turnos_ipc.js
const { ipcMain } = require('electron');
const { getTurno, abrirTurno, cerrarTurno, getTurnoById, getTurnoAll } = require('../controller/turno_controller');

const registroTurnosIPC = () => {
    ipcMain.handle('turno:get', () => {
        return getTurno()
    });

    ipcMain.handle('turno:abrir',   (event, datos) => {
        return abrirTurno(datos)
    });

    ipcMain.handle('turno:cerrar',  (event, datos) => {
        return cerrarTurno(datos)
    });

    ipcMain.handle('turno:getById', (event, id) => {
        return getTurnoById(id)
    });

    ipcMain.handle('turno:getAll', (event, datos) => {
        return getTurnoAll(datos)
    });
}

module.exports = { registroTurnosIPC }