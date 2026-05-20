const Database = require('better-sqlite3');
const { app } = require('electron');
const path = require('path');
const fs = require('fs');

const dbPath = path.join(app.getPath('userData'), 'alpimax.db');
const db = new Database(dbPath);

const uploadDir =  path.join(app.getPath('userData'), 'uploads', 'products');

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// ! CREATE TABLE
db.prepare(`
  CREATE TABLE IF NOT EXISTS productos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,

    nombre TEXT NOT NULL,
    descripcion TEXT,

    precio_compra REAL DEFAULT 0,
    precio_venta REAL NOT NULL,

    stock INTEGER DEFAULT 0,

    unidad_medida TEXT,

    codigo_barra TEXT UNIQUE,

    imagen TEXT,

    categoria TEXT,

    activo INTEGER DEFAULT 1,

    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL DEFAULT NULL
  )
`).run();

module.exports = db;