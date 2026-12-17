const db = require('../../database/db');

const COP = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 });
const num = (n) => Number(n).toLocaleString('es-CO', { maximumFractionDigits: 3 });
const aDate = (s) => new Date(s.replace(' ', 'T') + 'Z');
const aSql  = (d) => d.toISOString().slice(0, 19).replace('T', ' ');
const pct = (a, b) => (b > 0 ? ((a - b) / b) * 100 : null);
const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];

function rangoAnterior(desde, hasta) {
    const d = aDate(desde), largo = aDate(hasta) - d;
    return { desde: aSql(new Date(d - largo - 1000)), hasta: aSql(new Date(d - 1000)) };
}

const totales = (desde, hasta) => {
    const r = db.prepare(`SELECT COUNT(*) AS ventas, COALESCE(SUM(total),0) AS total, COALESCE(SUM(cambio),0) AS cambio
                          FROM ventas WHERE created_at BETWEEN ? AND ?`).get(desde, hasta);
    return { ventas: r.ventas, total: r.total, cambio: r.cambio, ticket: r.ventas ? r.total / r.ventas : 0 };
};

const ingresoPorProducto = (desde, hasta) => db.prepare(`
    SELECT vp.producto_id AS id, MAX(vp.nombre) AS nombre, SUM(vp.cantidad) AS cantidad, SUM(vp.cantidad * vp.precio) AS ingreso
    FROM venta_productos vp JOIN ventas v ON v.id = vp.venta_id
    WHERE v.created_at BETWEEN ? AND ? GROUP BY vp.producto_id`).all(desde, hasta);

function porPagoNeto(desde, hasta) {
    const filas = db.prepare(`
        SELECT fp.nombre, SUM(vp.monto) AS total
        FROM venta_pagos vp JOIN ventas v ON v.id = vp.venta_id JOIN formas_pagos fp ON fp.id = vp.forma_pago_id
        WHERE v.created_at BETWEEN ? AND ? GROUP BY fp.id ORDER BY total DESC`).all(desde, hasta);
    const ef = filas.find(f => f.nombre.toLowerCase() === 'efectivo');
    if (ef) ef.total -= totales(desde, hasta).cambio;
    return filas;
}

const ventasPorDia = (desde, hasta) => db.prepare(`
    SELECT date(datetime(created_at, 'localtime')) AS dia, COUNT(*) AS ventas, SUM(total) AS total
    FROM ventas WHERE created_at BETWEEN ? AND ? GROUP BY dia ORDER BY dia`).all(desde, hasta);

function diagnostico({ desde, hasta } = {}) {
    if (!desde || !hasta) throw new Error('Elige un rango de fechas');
    const ant = rangoAnterior(desde, hasta);
    const act = totales(desde, hasta), prev = totales(ant.desde, ant.hasta);

    const productos = ingresoPorProducto(desde, hasta).sort((a, b) => b.ingreso - a.ingreso);
    const previos = new Map(ingresoPorProducto(ant.desde, ant.hasta).map(p => [p.id, p]));
    const cambios = productos.map(p => ({ nombre: p.nombre, delta: p.ingreso - (previos.get(p.id)?.ingreso ?? 0) }));
    for (const [id, p] of previos) if (!productos.some(x => x.id === id)) cambios.push({ nombre: p.nombre, delta: -p.ingreso });
    cambios.sort((a, b) => b.delta - a.delta);
    const suben = cambios.filter(c => c.delta > 0).slice(0, 3);
    const bajan = cambios.filter(c => c.delta < 0).slice(-3).reverse();

    const porCategoria = db.prepare(`
        SELECT COALESCE(NULLIF(TRIM(p.categoria), ''), 'Sin categoría') AS nombre, SUM(vp.cantidad * vp.precio) AS total
        FROM venta_productos vp JOIN ventas v ON v.id = vp.venta_id LEFT JOIN productos p ON p.id = vp.producto_id
        WHERE v.created_at BETWEEN ? AND ? GROUP BY 1 ORDER BY total DESC`).all(desde, hasta);

    const sem = Object.fromEntries(db.prepare(`
        SELECT strftime('%w', datetime(created_at, 'localtime')) AS n, SUM(total) AS total
        FROM ventas WHERE created_at BETWEEN ? AND ? GROUP BY n`).all(desde, hasta).map(r => [r.n, r.total]));
    const porDiaSemana = DIAS.map((nombre, i) => ({ nombre, total: sem[String(i)] ?? 0 }));

    const hrs = Object.fromEntries(db.prepare(`
        SELECT strftime('%H', datetime(created_at, 'localtime')) AS h, SUM(total) AS total
        FROM ventas WHERE created_at BETWEEN ? AND ? GROUP BY h`).all(desde, hasta).map(r => [r.h, r.total]));
    const porHora = Object.entries(hrs).map(([h, total]) => ({ nombre: `${h}:00`, total })).sort((a, b) => a.nombre.localeCompare(b.nombre));

    const hallazgos = [];
    if (act.ventas === 0) {
        hallazgos.push('No hay ventas en este rango.');
    } else {
        const dTotal = pct(act.total, prev.total);
        if (dTotal === null) {
            hallazgos.push('No hay ventas en el periodo anterior, así que no hay con qué comparar.');
        } else {
            const dv = pct(act.ventas, prev.ventas), dt = pct(act.ticket, prev.ticket);
            hallazgos.push(`Las ventas ${dTotal >= 0 ? 'subieron' : 'bajaron'} ${Math.abs(dTotal).toFixed(0)} % frente al periodo anterior (${COP.format(prev.total)} → ${COP.format(act.total)}).`);
            hallazgos.push(`Se explica por ${Math.abs(dv).toFixed(0)} % ${dv >= 0 ? 'más' : 'menos'} ventas realizadas y un ticket promedio ${dt >= 0 ? 'mayor' : 'menor'} en ${Math.abs(dt).toFixed(0)} %.`);
        }
        if (suben.length) hallazgos.push(`Más crecieron: ${suben.map(c => `${c.nombre} (+${COP.format(c.delta)})`).join(', ')}.`);
        if (bajan.length) hallazgos.push(`Más cayeron: ${bajan.map(c => `${c.nombre} (${COP.format(c.delta)})`).join(', ')}.`);

        const mejorDia = [...porDiaSemana].sort((a, b) => b.total - a.total)[0];
        if (mejorDia.total > 0) hallazgos.push(`Tu mejor día de la semana es el ${mejorDia.nombre}.`);
        const mejorHora = [...porHora].sort((a, b) => b.total - a.total)[0];
        if (mejorHora) hallazgos.push(`La hora con más ventas es ${mejorHora.nombre}.`);

        if (productos[0] && productos[0].ingreso / act.total > 0.4)
            hallazgos.push(`"${productos[0].nombre}" concentra el ${((productos[0].ingreso / act.total) * 100).toFixed(0)} % de tus ingresos: dependes mucho de un solo producto.`);
    }

    return {
        actual: act, anterior: prev,
        porDia: ventasPorDia(desde, hasta),
        topProductos: productos.slice(0, 10),
        porPago: porPagoNeto(desde, hasta),
        porCategoria, porDiaSemana, porHora, hallazgos,
    };
}

function prescriptiva() {
    const ahora = Date.now();
    const d30 = aSql(new Date(ahora - 30 * 86400000));
    const d60 = aSql(new Date(ahora - 60 * 86400000));

    const vendido = (cond, desde) => `(SELECT COALESCE(SUM(vp.cantidad), 0) FROM venta_productos vp JOIN ventas v ON v.id = vp.venta_id
                                       WHERE ${cond} AND v.created_at >= '${desde}')`;

    const lineas = [
        ...db.prepare(`
            SELECT p.nombre, p.stock, p.created_at, p.precio_compra AS costo,
                   ${vendido('vp.producto_id = p.id AND vp.variante_id IS NULL', d30)} AS v30,
                   ${vendido('vp.producto_id = p.id AND vp.variante_id IS NULL', d60)} AS v60
            FROM productos p WHERE p.deleted_at IS NULL AND p.activo = 1 AND p.tiene_variantes = 0`).all(),
        ...db.prepare(`
            SELECT p.nombre || ' (' || v.talla || COALESCE(' · ' || v.color, '') || ')' AS nombre,
                   v.stock, v.created_at, p.precio_compra AS costo,
                   ${vendido('vp.variante_id = v.id', d30)} AS v30,
                   ${vendido('vp.variante_id = v.id', d60)} AS v60
            FROM producto_variantes v JOIN productos p ON p.id = v.producto_id
            WHERE v.deleted_at IS NULL AND p.deleted_at IS NULL AND p.activo = 1`).all(),
    ];

    const recs = [];
    for (const l of lineas) {
        const diario = l.v30 / 30;
        if (l.stock <= 0 && l.v30 > 0) {
            recs.push({ prioridad: 'alta', tipo: 'Agotado', producto: l.nombre,
                detalle: `Está agotado y vendió ${num(l.v30)} en los últimos 30 días.`,
                accion: `Reponer unas ${Math.ceil(l.v30)} unidades.` });
        } else if (l.v30 > 0 && l.stock / diario < 7) {
            const dias = Math.floor(l.stock / diario);
            recs.push({ prioridad: dias < 3 ? 'alta' : 'media', tipo: 'Stock bajo', producto: l.nombre,
                detalle: `Quedan ${num(l.stock)}: alcanza para unos ${dias} día(s) al ritmo actual.`,
                accion: `Pedir unas ${Math.max(1, Math.ceil(diario * 30 - l.stock))} para cubrir 30 días.` });
        } else if (l.stock > 0 && l.v60 === 0 && l.created_at < d60) {
            const parado = l.stock * (l.costo || 0);
            recs.push({ prioridad: 'media', tipo: 'Sin movimiento', producto: l.nombre,
                detalle: `Sin ventas en 60 días; hay ${num(l.stock)} en bodega${parado ? ` (${COP.format(parado)} a costo)` : ''}.`,
                accion: 'Considera una promoción, un combo o liquidarlo.' });
        }
    }

    const conCosto = db.prepare(`SELECT nombre, precio_compra AS costo, precio_venta AS venta FROM productos
                                 WHERE deleted_at IS NULL AND activo = 1 AND precio_compra > 0 AND precio_venta > 0`).all();
    for (const p of conCosto) {
        const margen = (p.venta - p.costo) / p.venta;
        if (margen < 0.15) {
            recs.push({ prioridad: margen < 0 ? 'alta' : 'baja', tipo: 'Margen bajo', producto: p.nombre,
                detalle: `Margen de ${(margen * 100).toFixed(0)} %: compras a ${COP.format(p.costo)} y vendes a ${COP.format(p.venta)}.`,
                accion: `Para ganar 30 % cobra al menos ${COP.format(Math.ceil(p.costo / 0.7 / 100) * 100)}.` });
        }
    }

    const orden = { alta: 0, media: 1, baja: 2 };
    recs.sort((a, b) => orden[a.prioridad] - orden[b.prioridad]);
    return {
        recomendaciones: recs,
        resumen: { alta: recs.filter(r => r.prioridad === 'alta').length, media: recs.filter(r => r.prioridad === 'media').length, baja: recs.filter(r => r.prioridad === 'baja').length },
    };
}

module.exports = { diagnostico, prescriptiva, porPagoNeto, ventasPorDia };