const { app } = require('electron');
const path = require('path');
const Database = require('better-sqlite3');
const fs = require('fs');
const db = require('../../database/db');

const dbPath = path.join(app.getPath("appData"), 'alphimax.db');
const dirPath = path.join(app.getPath("appData"), 'respaldo')
const MAX = 7;
const TABLAS = ['turnos', 'productos', 'clientes', 'ventas', 'venta_productos', 'venta_pagos', 'formas_pagos', 'config_empresa'];

const dd = (n) => String(n).padStart(2, '0');
const sello = (d = new Date()) =>
    `${d.getFullYear()}-${dd(d.getMonth() + 1)}-${dd(d.getDate())}_${dd(d.getHours())}${dd(d.getMinutes())}`;

const sugerenciaBabosa = () => `AlphimaPos-RESPALDO-${sello()}.db`;

const realizarRespaldo = async (destino) => {
    if(path.resolve(destino) === path.resolve(dbPath)) throw new Error('El destino debe ser diferente al que ya está en la base de datos.');
    fs.rmSync(destino, { force: true });
    await db.backup(destino);
}

const validarRespaldo = (ruta) => {
    let pinpon;
    try {

        pinpon = new Database(ruta, {readonly: true, fileMustExist: true});
        if (pinpon.pragma('integrity_check', { simple: true }) !== 'ok') throw new Error('El archivo esta corrupto.');
        const tablas = pinpon.prepare("SELECT name FROM sqlite_master WHERE type = 'table'").all().map(r => r.name);
        if (!TABLAS.every(n => tablas.includes(n))) throw new Error('El archivo esta incompleto, hacen falta tablas.');

    } catch{
        throw new Error('El archivo no es valido para insertar respaldo.')
    } finally {
        pinpon?.close();
    }
}

const repararRespaldo = async (ruta) => {
    validarRespaldo(ruta);

    fs.mkdirSync(dirRespaldos, { recursive: true });
    await db.backup(path.join(dirRespaldos, `antes-de-restaurar-${sello()}.db`));   // red de seguridad

    db.close();
    const tmp = dbPath + '.restaurando';
    fs.copyFileSync(ruta, tmp);
    for (const ext of ['-wal', '-shm', '-journal']) fs.rmSync(dbPath + ext, { force: true });
    fs.renameSync(tmp, dbPath);

    app.relaunch();
    app.exit(0);
} 

const autoRespaldo = async () => {
    try {
        fs.mkdirSync(dirRespaldos, { recursive: true });
        const autos = () => fs.readdirSync(dirRespaldos).filter(f => f.startsWith('auto-') && f.endsWith('.db')).sort();

        const ultimo = autos().at(-1);
        if (ultimo) {
            const edad = Date.now() - fs.statSync(path.join(dirRespaldos, ultimo)).mtimeMs;
            if (edad < 20 * 60 * 60 * 1000) return;
        }

        await db.backup(path.join(dirRespaldos, `auto-${sello()}.db`));

        autos().slice(0, -MAX).forEach(f => fs.rmSync(path.join(dirRespaldos, f), { force: true }));
    } catch (e) {
        console.error('Respaldo automático falló:', e.message);
    }
}

function infoRespaldos() {
    fs.mkdirSync(dirRespaldos, { recursive: true });
    const archivos = fs.readdirSync(dirRespaldos)
        .filter(f => f.endsWith('.db'))
        .map(f => {
            const s = fs.statSync(path.join(dirRespaldos, f));
            return { nombre: f, fecha: s.mtime.toISOString(), bytes: s.size };
        })
        .sort((a, b) => b.fecha.localeCompare(a.fecha));
    return { carpeta: dirRespaldos, archivos };
}

module.exports = {infoRespaldos, autoRespaldo, repararRespaldo, validarRespaldo, realizarRespaldo, sugerenciaBabosa, dirPath}