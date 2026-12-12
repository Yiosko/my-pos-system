const db = require('../../database/db');
const { randomUUID } = require('crypto');

const { paginar } = require('../utils/paginar');

function getCustomersPage({ q, pagina, porPagina } = {}) {
    return paginar({ tabla: 'clientes', columnas: ['nombre', 'documento', 'telefono', 'email'], orden: 'nombre', q, pagina, porPagina });
}

function getCustomers () {
    return db.prepare('SELECT * FROM clientes').all();
}

function limpiar(c) {
    const nombre = String(c.nombre ?? '').trim();
    if(!nombre) throw Error('Se requiere el nombre del cliente');

    const documento = c.documento?.trim() || null;
    if (documento === '222222222222') throw Error('El documento esta reservado a consumidor final.');

    return {
        nombre,
        documento,
        tipo_doc: c.tipo_doc || 'CC',
        telefono: c.telefono?.trim() || null,
        email:    c.email?.trim() || null,
    }
}

function traducir(e) {
    if (String(e.message).includes('UNIQUE') && String(e.message).includes('documento'))
        return new Error('Ya existe un cliente con ese documento');
    return e;
}

function createCustomer (data) {
    const id = randomUUID();
    const c = limpiar(data);

    try {
        db.prepare(`INSERT INTO clientes
                    (id, nombre, tipo_doc, documento, telefono, email)
                    VALUES (?,?,?,?,?,?)
            `).run(id, c.nombre, c.tipo_doc, c.documento, c.telefono, c.email);
    } catch (e) {
        throw traducir(e);
    }

    return db.prepare('SELECT * FROM clientes WHERE id = ?').run(id);
}

function updateCustomer (id, data) {
    const c = limpiar(data);

    try {
        const r = db.prepare(`UPDATE clientes SET
                    nombre=?, tipo_doc=?, documento=?, telefono=?, email=?, updated_at=CURRENT_TIMESTAMP
                    WHERE id=? and deleted_at IS NULL
            `).run(c.nombre, c.tipo_doc, c.documento, c.telefono, c.email, id);

        if(r.changes === 0) throw new Error('Cliente no encontrado');
    } catch(e){
        throw traducir(e);
    }

    return db.prepare('SELECT * FROM clientes WHERE id = ?').run(id);
}

function deleteCustomer(id) {
    db.prepare('UPDATE clientes SET activo = 0, deleted_at = CURRENT_TIMESTAMP WHERE id = ?').run(id);
    return true;
}
module.exports = { getCustomers, createCustomer, updateCustomer, deleteCustomer, getCustomersPage}