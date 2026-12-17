const db = require('../../database/db');
const { randomUUID } = require('crypto');

const ins = db.prepare(`INSERT INTO movimientos_inventario
    (id, producto_id, variante_id, tipo, cantidad, saldo, referencia) VALUES (?,?,?,?,?,?,?)`);

function registrarMov({ productoId, varianteId = null, tipo, cantidad, saldo, referencia = null }) {
    if (!cantidad) return;
    ins.run(randomUUID(), productoId, varianteId, tipo, cantidad, saldo, referencia);
}

module.exports = { registrarMov };