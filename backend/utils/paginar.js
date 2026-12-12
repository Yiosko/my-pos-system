const db = require('../../database/db');

const escapar = (s) => s.replace(/[\\%_]/g, '\\$&');       // que % y _ del usuario no sean comodines

function paginar({ tabla, columnas, orden, q = '', pagina = 1, porPagina = 10 }) {
    const pp   = Math.min(Math.max(parseInt(porPagina) || 10, 1), 100);
    const like = `%${escapar(String(q).trim())}%`;
    const busca = columnas.map(c => `${c} LIKE @like ESCAPE '\\'`).join(' OR ');
    const where = `deleted_at IS NULL AND (${busca})`;

    const total   = db.prepare(`SELECT COUNT(*) AS n FROM ${tabla} WHERE ${where}`).get({ like }).n;
    const paginas = Math.max(1, Math.ceil(total / pp));
    const p       = Math.min(Math.max(parseInt(pagina) || 1, 1), paginas);   // corrige páginas fuera de rango

    const filas = db.prepare(`SELECT * FROM ${tabla} WHERE ${where} ORDER BY ${orden} LIMIT @lim OFFSET @off`)
                    .all({ like, lim: pp, off: (p - 1) * pp });

    return { filas, total, pagina: p, paginas };
}

module.exports = { paginar };