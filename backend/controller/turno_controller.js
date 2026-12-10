const db = require('../../database/db');
const { randomUUID } = require('crypto');

const turnoAbierto = () => db.prepare('SELECT * FROM turnos WHERE cerrado_at IS NULL').get() ?? null;

function resumen(t) {
    if (!t) return null;
    const v = db.prepare(`SELECT COUNT(*) AS cantidad, COALESCE(SUM(total),0) AS total,
                                 COALESCE(SUM(cambio),0) AS cambio
                          FROM ventas WHERE turno_id = ?`).get(t.id);

    const porPago = db.prepare(`
        SELECT fp.nombre, COALESCE(SUM(vp.monto),0) AS monto
        FROM venta_pagos vp
        JOIN ventas ve ON ve.id = vp.venta_id
        JOIN formas_pagos fp ON fp.id = vp.forma_pago_id
        WHERE ve.turno_id = ?
        GROUP BY fp.nombre`).all(t.id);

    const efectivoCobrado = porPago.find(p => p.nombre.toLowerCase() === 'efectivo')?.monto ?? 0;
    const esperado = t.monto_apertura + efectivoCobrado - v.cambio;

    return { ...t, ventas: v.cantidad, total_ventas: v.total, por_pago: porPago, efectivo_esperado_calc: esperado };
}

function getTurno() { return resumen(turnoAbierto()); }

function abrirTurno({ monto }) {
    const m = Number(monto);
    if (!(m >= 0)) throw new Error('El monto inicial no es válido');
    if (turnoAbierto()) throw new Error('Ya hay una caja abierta');
    const id = randomUUID();
    db.prepare('INSERT INTO turnos (id, monto_apertura) VALUES (?, ?)').run(id, m);
    return getTurno();
}

function cerrarTurno({ contado, notas }) {
    const c = Number(contado);
    if (!(c >= 0)) throw new Error('El efectivo contado no es válido');

    const t = resumen(turnoAbierto());
    if (!t) throw new Error('No hay caja abierta');

    const diferencia = c - t.efectivo_esperado_calc;
    db.prepare(`UPDATE turnos SET cerrado_at = CURRENT_TIMESTAMP, efectivo_esperado = ?,
                efectivo_contado = ?, diferencia = ?, notas = ? WHERE id = ?`)
      .run(t.efectivo_esperado_calc, c, diferencia, notas?.trim() || null, t.id);

    return db.prepare('SELECT * FROM turnos WHERE id = ?').get(t.id);
}

function getTurnoById(id) {
    const t = db.prepare('SELECT * FROM turnos WHERE id = ?').get(id);
    return resumen(t);
}

function getTurnoAll({desde, hasta, pagina = 1, porPagina = 10} = {}) {
    const d = desde ?? null;
    const h = hasta ?? null;

    const where = `WHERE (? IS NULL OR t.abierto_at >= ?) AND (? IS NULL OR t.abierto_at <= ?)`;
    const total = db.prepare(`SELECT COUNT(*) AS n FROM turnos t ${where}`).get(d, d, h, h).n;

    const filas = db.prepare(`
        SELECT t.*,
               (SELECT COUNT(*) FROM ventas v WHERE v.turno_id = t.id) AS ventas,
               (SELECT COALESCE(SUM(total),0) FROM ventas v WHERE v.turno_id = t.id) AS total_ventas
        FROM turnos t ${where}
        ORDER BY t.abierto_at DESC
        LIMIT ? OFFSET ?`).all(d, d, h, h, porPagina, (pagina - 1) * porPagina);

    return { filas, total, paginas: Math.max(1, Math.ceil(total / porPagina)) };
}
module.exports = { getTurno, abrirTurno, cerrarTurno, turnoAbierto, getTurnoById, getTurnoAll };