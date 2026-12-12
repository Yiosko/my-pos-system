const { ipcMain, dialog, BrowserWindow, shell, app } = require('electron');
const path = require('path');
const { realizarRespaldo, validarRespaldo, sugerenciaBabosa, infoRespaldos, dirPath } = require('../controller/respaldo_controller');

const registroRespaldoIPC = () => {
    ipcMain.handle('backup:crear', async (event) => {

        const win = BrowserWindow.fromWebContents(event.sender);
        const { canceled, filePath } = await dialog.showSaveDialog(win, {
            title: 'Guardar respaldo',
            defaultPath: path.join(app.getPath('documents'), sugerenciaBabosa()),
        });

        if (canceled || !filePath) return { cancelado: true };
        await realizarRespaldo(filePath)
        return { ok: true, ruta: filePath }
    })

    ipcMain.handle('backup:restaurar', async (event) => {
        const win = BrowserWindow.fromWebContents(event.sender);
        const { canceled, filePaths } = await dialog.showOpenDialog(win, {
            title: 'Elegir respaldo', properties: ['openFile'], filters: FILTROS,
        });
        if (canceled || !filePaths[0]) return { cancelado: true };

        validarRespaldo(filePaths[0]);

        const { response } = await dialog.showMessageBox(win, {
            type: 'warning',
            buttons: ['Cancelar', 'Restaurar'], defaultId: 0, cancelId: 0,
            title: 'Restaurar respaldo',
            message: 'Se reemplazarán TODOS los datos actuales por los del respaldo.',
            detail: 'Antes se guardará una copia de los datos actuales. La aplicación se reiniciará.',
        });
        if (response !== 1) return { cancelado: true };
        
        await validarRespaldo(filePaths[0]);
        return { ok: true}

    })

    ipcMain.handle('backup:info', () => { 
        return infoRespaldos();
    })
    ipcMain.handle('backup:abrirCarpeta', () => {
        return shell.openPath(dirPath);
    })
}


module.exports = { registroRespaldoIPC }