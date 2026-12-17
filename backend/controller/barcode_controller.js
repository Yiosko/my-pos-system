const db = require('../../database/db');
const { ean13 } = require('../utils/ean13');
const { codigoEnUso } = require('./variantes_controller');

const leer = db.prepare("SELECT valor FROM config_empresa WHERE clave = 'barcode_seq'");
const guardar = db.prepare(`INSERT INTO config_empresa (clave, valor) VALUES ('barcode_seq', ?)
                            ON CONFLICT(clave) DO UPDATE SET valor = excluded.valor, updated_at = CURRENT_TIMESTAMP`);

function generarCodigo() {
    return db.transaction(() => {
        for (let i = 0; i < 1000; i++) {
            const n = Number(leer.get()?.valor ?? 0) + 1;
            guardar.run(String(n));
            const codigo = ean13(n);
            if (!codigoEnUso(codigo)) return codigo;
        }
        throw new Error('No se pudo generar un código libre');
    })();
}

module.exports = { generarCodigo };