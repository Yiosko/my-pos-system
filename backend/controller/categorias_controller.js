const db = require('../../database/db');
const { randomUUID } = require('crypto');

const limpio = (v) => String(v ?? '').trim().replace(/\s+/g, ' ').slice(0, 60);
const porId = (id) => db.prepare('SELECT * FROM categorias WHERE id = ?').get(id);

function getCategorias() {
    return db.prepare(`
        SELECT c.id, c.nombre,
               (SELECT COUNT(*) FROM productos p
                 WHERE p.categoria = c.nombre COLLATE NOCASE AND p.deleted_at IS NULL) AS productos
        FROM categorias c ORDER BY c.nombre`).all();
}

function traducir(e) {
    return String(e.message).includes('UNIQUE') ? new Error('Ya existe una categoría con ese nombre') : e;
}

function crearCategoria(nombre) {
    const n = limpio(nombre);
    if (!n) throw new Error('El nombre es obligatorio');
    try {
        const id = randomUUID();
        db.prepare('INSERT INTO categorias (id, nombre) VALUES (?, ?)').run(id, n);
        return porId(id);
    } catch (e) { throw traducir(e); }
}

const renombrar = db.transaction((id, nombre) => {
    const n = limpio(nombre);
    if (!n) throw new Error('El nombre es obligatorio');
    const antes = porId(id);
    if (!antes) throw new Error('Categoría no encontrada');

    db.prepare('UPDATE categorias SET nombre = ? WHERE id = ?').run(n, id);
    db.prepare(`UPDATE productos SET categoria = ?, updated_at = CURRENT_TIMESTAMP
                WHERE categoria = ? COLLATE NOCASE`).run(n, antes.nombre);
    return porId(id);
});
function renombrarCategoria(id, nombre) {
    try { return renombrar(id, nombre); } catch (e) { throw traducir(e); }
}

const eliminar = db.transaction((id) => {
    const c = porId(id);
    if (!c) return true;
    db.prepare(`UPDATE productos SET categoria = NULL, updated_at = CURRENT_TIMESTAMP
                WHERE categoria = ? COLLATE NOCASE`).run(c.nombre);
    db.prepare('DELETE FROM categorias WHERE id = ?').run(id);
    return true;
});
const eliminarCategoria = (id) => eliminar(id);

module.exports = { getCategorias, crearCategoria, renombrarCategoria, eliminarCategoria };