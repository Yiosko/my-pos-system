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

// ! ACTIVAR CLAVES FORÁNEAS (justo después de crear `db`)
db.pragma('foreign_keys = ON');

// ! FORMAS DE PAGO  (corregido DEFAULT)
db.prepare(`
  CREATE TABLE IF NOT EXISTS formas_pagos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT NOT NULL UNIQUE,
    activo INTEGER DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL DEFAULT NULL
  )
`).run();

// datos iniciales (OR IGNORE: no duplica en cada arranque)
db.prepare(`INSERT OR IGNORE INTO formas_pagos (nombre) VALUES ('Efectivo'), ('Tarjeta'), ('Transferencia')`).run();

// ! CLIENTES
db.prepare(`
  CREATE TABLE IF NOT EXISTS clientes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT NOT NULL,
    tipo_doc TEXT,
    documento TEXT UNIQUE,
    telefono TEXT,
    email TEXT,
    activo INTEGER DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL DEFAULT NULL
  )
`).run();

// ! VENTAS (CABECERA)
db.prepare(`
  CREATE TABLE IF NOT EXISTS ventas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    numero TEXT UNIQUE,
    cliente_id INTEGER,                 -- NULL = Consumidor Final
    cliente_nombre TEXT NOT NULL,       -- copia al momento de vender
    cliente_tipo_doc TEXT,
    cliente_documento TEXT,
    total REAL NOT NULL,
    pagado REAL NOT NULL,
    cambio REAL DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (cliente_id) REFERENCES clientes(id)
  )
`).run();

// ! VENTA PRODUCTOS (DETALLE)
db.prepare(`
  CREATE TABLE IF NOT EXISTS venta_productos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    venta_id INTEGER NOT NULL,
    producto_id INTEGER NOT NULL,
    nombre TEXT NOT NULL,               -- copia del nombre
    precio REAL NOT NULL,               -- copia del precio
    cantidad INTEGER NOT NULL,
    FOREIGN KEY (venta_id) REFERENCES ventas(id),
    FOREIGN KEY (producto_id) REFERENCES productos(id)
  )
`).run();

// ! VENTA PAGOS (DETALLE)
db.prepare(`
  CREATE TABLE IF NOT EXISTS venta_pagos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    venta_id INTEGER NOT NULL,
    forma_pago_id INTEGER NOT NULL,
    monto REAL NOT NULL,
    FOREIGN KEY (venta_id) REFERENCES ventas(id),
    FOREIGN KEY (forma_pago_id) REFERENCES formas_pagos(id)
  )
`).run();

module.exports = db;