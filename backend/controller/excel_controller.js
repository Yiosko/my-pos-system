const ExcelJS = require('exceljs');
const db = require('../../database/db');
const { r2 } = require('../utils/unidades');
const { porPagoNeto, ventasPorDia } = require('./reportes_controller');

const MONEDA = '"$"#,##0';
const FECHA = 'dd/mm/yyyy hh:mm';
const comoFecha = (s) => new Date(s.replace(' ', 'T') + 'Z');

function hoja(wb, nombre, columnas) {
    const ws = wb.addWorksheet(nombre);
    ws.columns = columnas;
    const f = ws.getRow(1);
    f.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    f.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1F2937' } };
    ws.views = [{ state: 'frozen', ySplit: 1 }];
    ws.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: columnas.length } };
    return ws;
}

const nuevoLibro = () => { const wb = new ExcelJS.Workbook(); wb.creator = 'AlphimaPos'; return wb; };

async function exportarVentas({ desde, hasta }, ruta) {
    const wb = nuevoLibro();

    const ws = hoja(wb, 'Ventas', [
        { header: 'N°', key: 'numero', width: 10 },
        { header: 'Fecha', key: 'fecha', width: 18, style: { numFmt: FECHA } },
        { header: 'Cliente', key: 'cliente', width: 28 },
        { header: 'Documento', key: 'documento', width: 18 },
        { header: 'Forma de pago', key: 'pagos', width: 26 },
        { header: 'Total', key: 'total', width: 14, style: { numFmt: MONEDA } },
        { header: 'Pagado', key: 'pagado', width: 14, style: { numFmt: MONEDA } },
        { header: 'Cambio', key: 'cambio', width: 14, style: { numFmt: MONEDA } },
    ]);
    const ventas = db.prepare(`
        SELECT v.numero, datetime(v.created_at, 'localtime') AS fecha, v.cliente_nombre AS cliente,
               TRIM(COALESCE(v.cliente_tipo_doc, '') || ' ' || COALESCE(v.cliente_documento, '')) AS documento,
               (SELECT group_concat(fp.nombre, ', ') FROM venta_pagos vp JOIN formas_pagos fp ON fp.id = vp.forma_pago_id WHERE vp.venta_id = v.id) AS pagos,
               v.total, v.pagado, v.cambio
        FROM ventas v WHERE v.created_at BETWEEN ? AND ? ORDER BY v.created_at`).all(desde, hasta);
    ventas.forEach(v => ws.addRow({ ...v, fecha: comoFecha(v.fecha) }));
    if (ventas.length) {
        const fin = ventas.length + 1;
        const t = ws.addRow({ cliente: 'TOTAL' });
        t.font = { bold: true };
        t.getCell('total').value = { formula: `SUM(F2:F${fin})`, result: r2(ventas.reduce((a, v) => a + v.total, 0)) };
        t.getCell('total').numFmt = MONEDA;
    }

    const wd = hoja(wb, 'Detalle', [
        { header: 'N° venta', key: 'numero', width: 10 },
        { header: 'Fecha', key: 'fecha', width: 18, style: { numFmt: FECHA } },
        { header: 'Producto', key: 'nombre', width: 30 },
        { header: 'Talla / color', key: 'detalle', width: 20 },
        { header: 'Categoría', key: 'categoria', width: 18 },
        { header: 'Cantidad', key: 'cantidad', width: 10, style: { numFmt: '#,##0.###' } },
        { header: 'Unidad', key: 'unidad', width: 8 },
        { header: 'Precio', key: 'precio', width: 14, style: { numFmt: MONEDA } },
        { header: 'Subtotal', key: 'subtotal', width: 14, style: { numFmt: MONEDA } },
    ]);
    db.prepare(`
        SELECT v.numero, datetime(v.created_at, 'localtime') AS fecha, vp.nombre, vp.detalle, p.categoria,
               vp.cantidad, vp.unidad, vp.precio
        FROM venta_productos vp JOIN ventas v ON v.id = vp.venta_id LEFT JOIN productos p ON p.id = vp.producto_id
        WHERE v.created_at BETWEEN ? AND ? ORDER BY v.created_at, v.numero`).all(desde, hasta)
        .forEach(l => wd.addRow({ ...l, fecha: comoFecha(l.fecha), subtotal: r2(l.cantidad * l.precio) }));

    const wr = hoja(wb, 'Resumen', [
        { header: 'Forma de pago', key: 'a', width: 24 },
        { header: 'Total cobrado', key: 'b', width: 16, style: { numFmt: MONEDA } },
        { header: '', key: 'c', width: 4 },
        { header: 'Día', key: 'd', width: 14 },
        { header: 'Ventas', key: 'e', width: 10 },
        { header: 'Total', key: 'f', width: 16, style: { numFmt: MONEDA } },
    ]);
    const pagos = porPagoNeto(desde, hasta), dias = ventasPorDia(desde, hasta);
    for (let i = 0; i < Math.max(pagos.length, dias.length); i++) {
        wr.addRow({ a: pagos[i]?.nombre, b: pagos[i]?.total, d: dias[i]?.dia, e: dias[i]?.ventas, f: dias[i]?.total });
    }

    await wb.xlsx.writeFile(ruta);
}

async function exportarInventario({ desde, hasta }, ruta) {
    const wb = nuevoLibro();

    const wi = hoja(wb, 'Inventario', [
        { header: 'Producto', key: 'producto', width: 30 },
        { header: 'Talla / color', key: 'variante', width: 18 },
        { header: 'Categoría', key: 'categoria', width: 18 },
        { header: 'Código de barras', key: 'codigo', width: 18 },
        { header: 'Unidad', key: 'unidad', width: 8 },
        { header: 'Stock', key: 'stock', width: 10, style: { numFmt: '#,##0.###' } },
        { header: 'Costo', key: 'costo', width: 14, style: { numFmt: MONEDA } },
        { header: 'Precio venta', key: 'precio', width: 14, style: { numFmt: MONEDA } },
        { header: 'Valor a costo', key: 'vcosto', width: 16, style: { numFmt: MONEDA } },
        { header: 'Valor a venta', key: 'vventa', width: 16, style: { numFmt: MONEDA } },
    ]);

    const agregar = (d) => {
        const r = wi.rowCount + 1;
        wi.addRow({
            ...d,
            vcosto: { formula: `F${r}*G${r}`, result: r2(d.stock * d.costo) },
            vventa: { formula: `F${r}*H${r}`, result: r2(d.stock * d.precio) },
        });
    };

    const variantesDe = db.prepare('SELECT * FROM producto_variantes WHERE producto_id = ? AND deleted_at IS NULL ORDER BY rowid');
    const productos = db.prepare(`SELECT id, nombre, categoria, codigo_barra, unidad_medida, stock, precio_compra, precio_venta, tiene_variantes
                                  FROM productos WHERE deleted_at IS NULL ORDER BY nombre`).all();
    for (const p of productos) {
        const base = { producto: p.nombre, categoria: p.categoria, unidad: p.unidad_medida ?? 'UND', costo: p.precio_compra ?? 0 };
        if (p.tiene_variantes) {
            for (const v of variantesDe.all(p.id))
                agregar({ ...base, variante: [v.talla, v.color].filter(Boolean).join(' · '), codigo: v.codigo_barra, stock: v.stock, precio: v.precio_venta ?? p.precio_venta });
        } else {
            agregar({ ...base, codigo: p.codigo_barra, stock: p.stock, precio: p.precio_venta });
        }
    }
    if (wi.rowCount > 1) {
        const fin = wi.rowCount;
        const t = wi.addRow({ producto: 'TOTAL' });
        t.font = { bold: true };
        for (const [col, key] of [['I', 'vcosto'], ['J', 'vventa']]) {
            t.getCell(key).value = { formula: `SUM(${col}2:${col}${fin})` };
            t.getCell(key).numFmt = MONEDA;
        }
    }

    const wk = hoja(wb, 'Kardex', [
        { header: 'Fecha', key: 'fecha', width: 18, style: { numFmt: FECHA } },
        { header: 'Producto', key: 'producto', width: 30 },
        { header: 'Talla / color', key: 'variante', width: 18 },
        { header: 'Movimiento', key: 'tipo', width: 14 },
        { header: 'Referencia', key: 'referencia', width: 22 },
        { header: 'Entrada', key: 'entrada', width: 10, style: { numFmt: '#,##0.###' } },
        { header: 'Salida', key: 'salida', width: 10, style: { numFmt: '#,##0.###' } },
        { header: 'Saldo', key: 'saldo', width: 10, style: { numFmt: '#,##0.###' } },
    ]);
    const NOMBRE = { inicial: 'Saldo inicial', venta: 'Venta', ajuste: 'Ajuste' };
    db.prepare(`
        SELECT datetime(m.created_at, 'localtime') AS fecha, p.nombre AS producto, v.talla, v.color,
               m.tipo, m.referencia, m.cantidad, m.saldo
        FROM movimientos_inventario m
        JOIN productos p ON p.id = m.producto_id
        LEFT JOIN producto_variantes v ON v.id = m.variante_id
        WHERE p.deleted_at IS NULL AND m.created_at BETWEEN ? AND ?
        ORDER BY p.nombre, m.variante_id, m.rowid`).all(desde, hasta)
        .forEach(m => wk.addRow({
            fecha: comoFecha(m.fecha), producto: m.producto,
            variante: [m.talla, m.color].filter(Boolean).join(' · '),
            tipo: NOMBRE[m.tipo] ?? m.tipo, referencia: m.referencia,
            entrada: m.cantidad > 0 ? m.cantidad : null,
            salida: m.cantidad < 0 ? -m.cantidad : null,
            saldo: m.saldo,
        }));

    await wb.xlsx.writeFile(ruta);
}

module.exports = { exportarVentas, exportarInventario };