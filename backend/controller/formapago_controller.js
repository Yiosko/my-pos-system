const db = require('../../database/db');
const { randomUUID } = require('crypto');

const limpio = (v) => String(v ?? '').trim().replace(/\s+/g, ' ').slice(0, 40);
const porId = (id) => db.prepare('SELECT * FROM formas_pagos WHERE id = ?').get(id);

// las que se ofrecen al cobrar
function getPayments() {
    return db.prepare(`SELECT * FROM formas_pagos
                       WHERE activo = 1 AND deleted_at IS NULL
                       ORDER BY sistema DESC, rowid`).all();
}

// todas, para administrarlas en Configuración
function getPaymentsAdmin() {
    return db.prepare(`
        SELECT f.*, (SELECT COUNT(*) FROM venta_pagos vp WHERE vp.forma_pago_id = f.id) AS usos
        FROM formas_pagos f
        WHERE f.deleted_at IS NULL
        ORDER BY f.sistema DESC, f.rowid`).all();
}

function validarNombre(nombre, idActual = null) {
    if (!nombre) throw new Error('El nombre es obligatorio');
    // sin distinguir mayúsculas: evita un segundo "efectivo", que el sistema trataría como dinero en mano
    const repetido = db.prepare('SELECT 1 FROM formas_pagos WHERE lower(nombre) = lower(?) AND id IS NOT ?').get(nombre, idActual);
    if (repetido) throw new Error('Ya existe una forma de pago con ese nombre');
}

function crearPago(data) {
    const nombre = limpio(data?.nombre);
    validarNombre(nombre);
    const id = randomUUID();
    db.prepare('INSERT INTO formas_pagos (id, nombre) VALUES (?, ?)').run(id, nombre);
    return porId(id);
}

function actualizarPago(id, data = {}) {
    const f = porId(id);
    if (!f) throw new Error('Forma de pago no encontrada');
    if (f.sistema) throw new Error(`"${f.nombre}" es una forma de pago básica y no se puede modificar`);

    const nombre = 'nombre' in data ? limpio(data.nombre) : f.nombre;
    validarNombre(nombre, id);
    const activo = 'activo' in data ? (data.activo ? 1 : 0) : f.activo;

    db.prepare('UPDATE formas_pagos SET nombre = ?, activo = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
      .run(nombre, activo, id);
    return porId(id);
}

function eliminarPago(id) {
    const f = porId(id);
    if (!f) return { desactivada: false };
    if (f.sistema) throw new Error('Efectivo, Tarjeta y Transferencia no se pueden eliminar');

    const { n } = db.prepare('SELECT COUNT(*) AS n FROM venta_pagos WHERE forma_pago_id = ?').get(id);
    if (n > 0) {                                   // ya tiene ventas: se conserva el historial
        db.prepare('UPDATE formas_pagos SET activo = 0, updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(id);
        return { desactivada: true };
    }
    db.prepare('DELETE FROM formas_pagos WHERE id = ?').run(id);
    return { desactivada: false };
}

module.exports = { getPayments, getPaymentsAdmin, crearPago, actualizarPago, eliminarPago };