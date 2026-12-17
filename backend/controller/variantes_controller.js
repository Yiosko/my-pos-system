const db = require('../../database/db');
const { randomUUID } = require('crypto');

const { registrarMov } = require('./inventario_controller');

const txt = (v) => String(v ?? '').trim().slice(0, 40);

const etiquetaVariante = (v) =>
    [v.talla && (v.talla === 'Única' ? 'Talla única' : `Talla ${v.talla}`), v.color].filter(Boolean).join(' · ');

function getVariantes(productoId) {
    return db.prepare(`SELECT * FROM producto_variantes
                       WHERE producto_id = ? AND deleted_at IS NULL ORDER BY rowid`).all(productoId);
}

function recalcularStock(productoId) {
    db.prepare(`
        UPDATE productos SET
            tiene_variantes = EXISTS(SELECT 1 FROM producto_variantes WHERE producto_id = @id AND deleted_at IS NULL),
            stock = CASE WHEN EXISTS(SELECT 1 FROM producto_variantes WHERE producto_id = @id AND deleted_at IS NULL)
                         THEN (SELECT SUM(stock) FROM producto_variantes WHERE producto_id = @id AND deleted_at IS NULL)
                         ELSE stock END,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = @id`).run({ id: productoId });
}

function codigoEnUso(codigo, { productoId = null, varianteId = null } = {}) {
    if (!codigo) return false;
    const enProd = db.prepare('SELECT 1 FROM productos WHERE codigo_barra = ? AND deleted_at IS NULL AND id IS NOT ?').get(codigo, productoId);
    const enVar  = db.prepare('SELECT 1 FROM producto_variantes WHERE codigo_barra = ? AND deleted_at IS NULL AND id IS NOT ?').get(codigo, varianteId);
    return !!(enProd || enVar);
}

function guardarVariantes(productoId, lista) {
    const conservar = new Set(lista.filter(v => v.id).map(v => v.id));

    for (const e of getVariantes(productoId)) {
        if (!conservar.has(e.id)) {
            db.prepare(`UPDATE producto_variantes SET deleted_at = CURRENT_TIMESTAMP, activo = 0, codigo_barra = NULL WHERE id = ?`).run(e.id);
            if (e.stock) registrarMov({ productoId, varianteId: e.id, tipo: 'ajuste', cantidad: -e.stock, saldo: 0, referencia: 'Talla eliminada' });
        }
    }

    const ins = db.prepare(`INSERT INTO producto_variantes (id, producto_id, talla, color, codigo_barra, stock, precio_venta)
                            VALUES (?,?,?,?,?,?,?)`);
    const upd = db.prepare(`UPDATE producto_variantes SET talla=?, color=?, codigo_barra=?, stock=?, precio_venta=?, updated_at=CURRENT_TIMESTAMP
                            WHERE id=? AND producto_id=?`);
    const previa = db.prepare('SELECT stock FROM producto_variantes WHERE id = ? AND producto_id = ?');

    for (const raw of lista) {
        const talla = txt(raw.talla);
        if (!talla) throw new Error('Cada variante necesita una talla.');
        const color  = txt(raw.color) || null;
        const stock  = Math.trunc(Number(raw.stock || 0));
        const codigo = txt(raw.codigo_barra) || null;
        const precio = (raw.precio_venta === '' || raw.precio_venta == null) ? null : Number(raw.precio_venta);

        if (!(stock >= 0))                       throw new Error(`El stock de la talla ${talla} no es válido.`);
        if (precio !== null && !(precio >= 0))   throw new Error(`El precio de la talla ${talla} no es válido.`);
        if (codigoEnUso(codigo, { productoId, varianteId: raw.id ?? null }))
            throw new Error(`El código ${codigo} ya lo usa otro producto o talla.`);

        if (raw.id) {
            const antes = previa.get(raw.id, productoId);
            upd.run(talla, color, codigo, stock, precio, raw.id, productoId);
            if (antes && antes.stock !== stock)
                registrarMov({ productoId, varianteId: raw.id, tipo: 'ajuste', cantidad: stock - antes.stock, saldo: stock, referencia: 'Edición de producto' });
        } else {
            const nuevoId = randomUUID();
            ins.run(nuevoId, productoId, talla, color, codigo, stock, precio);
            if (stock > 0)
                registrarMov({ productoId, varianteId: nuevoId, tipo: 'inicial', cantidad: stock, saldo: stock, referencia: 'Talla nueva' });
        }
    }

    recalcularStock(productoId);
}

module.exports = { getVariantes, guardarVariantes, recalcularStock, codigoEnUso, etiquetaVariante };