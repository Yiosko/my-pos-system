const db = require('../../database/db');
const { randomUUID } = require('crypto');
const { permiteDecimales, r2, r3 } = require('../utils/unidades');

const { registrarMov } = require('./inventario_controller');
const { recalcularStock, etiquetaVariante } = require('./variantes_controller');
const { turnoAbierto } = require('./turno_controller');


const crearVenta = db.transaction(({clienteId, items, pago}) => {
    if(!items?.length) throw new Error('El carrito esta vacio');

    const turno = turnoAbierto();
    if(!turno) throw new Error ('Debes Tener turno abierto para realizar ventas.');

    const getProdu = db.prepare('SELECT id, nombre, precio_venta, stock, unidad_medida, tiene_variantes FROM productos WHERE id = ? AND deleted_at IS NULL');
    const getVar   = db.prepare('SELECT * FROM producto_variantes WHERE id = ? AND producto_id = ? AND deleted_at IS NULL');

    const lineas = items.map(i => {
        const p = getProdu.get(i.id);
        if (!p) throw new Error('Un producto del carrito ya no existe.');

        let disponible = p.stock, precio = p.precio_venta, varianteId = null, detalle = null;
        if (p.tiene_variantes) {
            const v = getVar.get(i.varianteId, p.id);
            if (!v) throw new Error(`Elige la talla de ${p.nombre}.`);
            varianteId = v.id; disponible = v.stock; precio = v.precio_venta ?? p.precio_venta; detalle = etiquetaVariante(v);
        }

        const bruto    = Number(i.cantidad);
        const cantidad = permiteDecimales(p.unidad_medida) ? r3(bruto) : Math.trunc(bruto);
        const nombreCompleto = detalle ? `${p.nombre} (${detalle})` : p.nombre;
        if (!(cantidad > 0))      throw new Error(`Cantidad invalida de ${nombreCompleto}.`);
        if (disponible < cantidad) throw new Error(`Cantidad rebasa el stock de ${nombreCompleto}.`);

        return { id: p.id, varianteId, detalle, nombre: p.nombre, precio, cantidad,
                unidad: p.unidad_medida, subtotal: r2(cantidad * precio) };
    });

    const total = r2(lineas.reduce((a, l) => a + l.subtotal, 0));
    const getPago = db.prepare('SELECT id, nombre FROM formas_pagos WHERE id = ? AND activo = 1 AND deleted_at IS NULL');

    const pagosOk = pago.map(p => {
        const f = getPago.get(p.id);
        if(!f) throw new Error(`Es invalida la forma de pago.`);
        if(!(Number(p.monto) > 0)) throw new Error(`El monto a pagar es invalido (${f.nombre}).`);

        return { formaPagoId: f.id, nombre: f.nombre, monto: Number(p.monto) };
    })

    const pagado = pagosOk.reduce((a, p) => a + p.monto, 0);
    const noEfectivo = pagosOk
                        .filter(p => p.nombre.toLowerCase() !== 'efectivo')
                            .reduce((a, p) => a + p.monto, 0);
    
    const esEfectivo = pagosOk.some(p => p.nombre.toLowerCase() === 'efectivo');

    if (pagado < total) throw new Error('El pago no cubre el total a pagar.');
    if (noEfectivo > total) throw new Error('Tarjeta/transferencia superan el total a pagar.');
    const cambio = esEfectivo ? pagado - total : 0;

    let cli = {id: null, nombre: 'Consumidor Final', tipo_doc: 'CC', documento: '222222222222'};

    if(clienteId){
        const c = db.prepare('SELECT id, nombre, tipo_doc, documento FROM clientes WHERE id = ?').get(clienteId);
        if (!c) throw new Error('Cliente no encontrado');
        cli = c;
    }

    const ventaId = randomUUID();
    const { siguiente } = db.prepare('SELECT COALESCE(MAX(CAST(numero AS INTEGER)), 0) + 1 AS siguiente FROM ventas').get();
    const numero = String(siguiente).padStart(6, '0');

    db.prepare(`INSERT INTO ventas 
                (id, numero, cliente_id, cliente_nombre, cliente_tipo_doc, cliente_documento, total, pagado, cambio, turno_id)
                    VALUES (?,?,?,?,?,?,?,?,?,?)
                `).run(ventaId, numero, cli.id, cli.nombre, cli.tipo_doc, cli.documento, total, pagado, cambio, turno.id);
    
    const insProd = db.prepare(`INSERT INTO venta_productos
                             (id, venta_id, producto_id, nombre, precio, cantidad, unidad, variante_id, detalle)
                                VALUES (?,?,?,?,?,?,?,?,?)`);
    const bajaStock = db.prepare(`UPDATE productos SET stock = ROUND(stock - ?, 3), updated_at = CURRENT_TIMESTAMP WHERE id = ? AND stock >= ?`);
    const bajaVar   = db.prepare(`UPDATE producto_variantes SET stock = stock - ?, updated_at = CURRENT_TIMESTAMP WHERE id = ? AND stock >= ?`);

    for (const l of lineas) {
        if (l.varianteId) {
            if (bajaVar.run(l.cantidad, l.varianteId, l.cantidad).changes === 0)
                throw new Error(`Stock insuficiente: ${l.nombre} (${l.detalle})`);
            recalcularStock(l.id);
            const saldo = db.prepare('SELECT stock FROM producto_variantes WHERE id = ?').get(l.varianteId).stock;
            registrarMov({ productoId: l.id, varianteId: l.varianteId, tipo: 'venta', cantidad: -l.cantidad, saldo, referencia: numero });
        } else {
            if (bajaStock.run(l.cantidad, l.id, l.cantidad).changes === 0)
                throw new Error(`Stock insuficiente: ${l.nombre}`);
            const saldo = db.prepare('SELECT stock FROM productos WHERE id = ?').get(l.id).stock;
            registrarMov({ productoId: l.id, tipo: 'venta', cantidad: -l.cantidad, saldo, referencia: numero });
        }
        insProd.run(randomUUID(), ventaId, l.id, l.nombre, l.precio, l.cantidad, l.unidad, l.varianteId, l.detalle);
    }

        const insPago = db.prepare('INSERT INTO venta_pagos (id, venta_id, forma_pago_id, monto) VALUES (?,?,?,?)');
        pagosOk.forEach(p => insPago.run(randomUUID(), ventaId, p.formaPagoId, p.monto));

        return ventaId;
    })

function getVenta(id) {
    const venta = db.prepare('SELECT * FROM ventas WHERE id = ?').get(id);
    if (!venta) return null;
    venta.items = db.prepare('SELECT * FROM venta_productos WHERE venta_id = ?').all(id);
    venta.pagos = db.prepare(`
        SELECT vp.monto, fp.nombre FROM venta_pagos vp
        JOIN formas_pagos fp ON fp.id = vp.forma_pago_id
        WHERE vp.venta_id = ?`).all(id);
    return venta;
}

function getInvoices({ desde, hasta } = {}) {
    return db.prepare(`
        SELECT id, numero, cliente_nombre, total, pagado, cambio, created_at
        FROM ventas
        WHERE (? IS NULL OR created_at >= ?)
          AND (? IS NULL OR created_at <= ?)
        ORDER BY created_at DESC
        LIMIT 500
    `).all(desde ?? null, desde ?? null, hasta ?? null, hasta ?? null);
}

module.exports = { crearVenta, getVenta, getInvoices };