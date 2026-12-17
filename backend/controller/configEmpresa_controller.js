const db = require('../../database/db');

const CAMPOS = {
    negocio_nombre:       'NOMBRE DEL NEGOCIO',
    negocio_logo: '',
    negocio_razon_social: '',
    negocio_nit:          '',
    negocio_direccion:    '',
    negocio_ciudad:       '',
    negocio_telefono:     '',
    negocio_correo:       '',
    ticket_mensaje:       '¡Gracias por su compra!',
    modelo_negocio: 'general',
    usa_variantes:  '0',
    vende_por_peso: '0',
    usa_paquetes:   '0',
};

function bienvenidaPendiente() {
    const hecho = db.prepare("SELECT valor FROM config_empresa WHERE clave = 'bienvenida_completada'").get();
    if (hecho?.valor === '1') return false;

    const tieneNombre = db.prepare("SELECT 1 FROM config_empresa WHERE clave = 'negocio_nombre'").get();
    const tieneVentas = db.prepare('SELECT 1 FROM ventas LIMIT 1').get();
    return !tieneNombre && !tieneVentas;
}

function completarBienvenida() {
    db.prepare(`INSERT INTO config_empresa (clave, valor) VALUES ('bienvenida_completada', '1')
                ON CONFLICT(clave) DO UPDATE SET valor = '1', updated_at = CURRENT_TIMESTAMP`).run();
    return true;
}

function getConfig() {
    const filas = db.prepare('SELECT clave, valor FROM config_empresa').all();
    const guardado = Object.fromEntries(filas.map(f => [f.clave, f.valor ?? '']));
    return { ...CAMPOS, ...guardado };
}

function setConfig(datos = {}) {
    if ('negocio_nombre' in datos && !String(datos.negocio_nombre).trim())
        throw new Error('El nombre del negocio es obligatorio');

    const correo = String(datos.negocio_correo ?? '').trim();
    if (correo && !/^\S+@\S+\.\S+$/.test(correo))
        throw new Error('El correo no es válido');

    if ('negocio_logo' in datos) {
        const logo = String(datos.negocio_logo ?? '');
        if (logo && !logo.startsWith('data:image/png;base64,')) throw new Error('El logo no es válido');
        if (logo.length > 150000) throw new Error('El logo es muy pesado');
    }

    const upsert = db.prepare(`
        INSERT INTO config_empresa (clave, valor) VALUES (?, ?)
        ON CONFLICT(clave) DO UPDATE SET valor = excluded.valor, updated_at = CURRENT_TIMESTAMP`);

    db.transaction(() => {
        for (const clave of Object.keys(CAMPOS)) {
            if (clave in datos) {
                const max = clave === 'negocio_logo' ? 150000 : 200;
                upsert.run(clave, String(datos[clave] ?? '').trim().slice(0, max));
            }
        }
    })();

    return getConfig();
}

module.exports = { getConfig, setConfig, bienvenidaPendiente, completarBienvenida };