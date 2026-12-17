const { ipcMain } = require('electron');
const { getCategorias, crearCategoria, renombrarCategoria, eliminarCategoria } = require('../controller/categorias_controller');

const registroCategoriasIPC = () => {
    ipcMain.handle('categories:getAll', () => {
        return getCategorias();
    })

    ipcMain.handle('categories:create', (event, nombre) => {
        return crearCategoria(nombre);
    })

    ipcMain.handle('categories:rename', (event, id, nombre) => {
        return renombrarCategoria(id, nombre);
    })

    ipcMain.handle('categories:delete', (event, id) => {
        return eliminarCategoria(id);
    })
}

module.exports = { registroCategoriasIPC }