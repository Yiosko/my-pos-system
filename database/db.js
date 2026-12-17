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
    id TEXT PRIMARY KEY,
    nombre TEXT NOT NULL UNIQUE,
    activo INTEGER DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL DEFAULT NULL
  )
`).run();

// datos iniciales (OR IGNORE: no duplica en cada arranque)
const insertForma = db.prepare('INSERT OR IGNORE INTO formas_pagos (id, nombre) VALUES (?, ?)');

insertForma.run('df6d13ec-62c5-41f9-9101-1490025a2f34', 'Efectivo');
insertForma.run('a6914bd7-6330-4060-9af3-358efbb08e16', 'Tarjeta');
insertForma.run('30fca70e-101e-4b64-b94c-ab8972e16ada', 'Transferencia');

const colsFP = db.prepare('PRAGMA table_info(formas_pagos)').all().map(c => c.name);
if (!colsFP.includes('sistema')) db.prepare('ALTER TABLE formas_pagos ADD COLUMN sistema INTEGER DEFAULT 0').run();

db.prepare(`UPDATE formas_pagos SET sistema = 1 WHERE id IN (?, ?, ?)`).run(
    'df6d13ec-62c5-41f9-9101-1490025a2f34',
    'a6914bd7-6330-4060-9af3-358efbb08e16',
    '30fca70e-101e-4b64-b94c-ab8972e16ada'
);

// ! PRODUCTOS
db.prepare(`
  CREATE TABLE IF NOT EXISTS productos (
    id TEXT PRIMARY KEY NOT NULL,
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

// ! CATEGORIAS

db.prepare(`
  CREATE TABLE IF NOT EXISTS categorias (
    id TEXT PRIMARY KEY NOT NULL,
    nombre TEXT NOT NULL UNIQUE COLLATE NOCASE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`).run();

db.prepare(`
  INSERT OR IGNORE INTO categorias (id, nombre)
  SELECT lower(hex(randomblob(16))), TRIM(categoria)
  FROM productos
  WHERE categoria IS NOT NULL AND TRIM(categoria) <> ''
  GROUP BY lower(TRIM(categoria))
`).run();


// ! CLIENTES
db.prepare(`
  CREATE TABLE IF NOT EXISTS clientes (
    id TEXT PRIMARY KEY,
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
    id TEXT PRIMARY KEY,
    numero TEXT UNIQUE,
    cliente_id TEXT,                 -- NULL = Consumidor Final
    cliente_nombre TEXT NOT NULL,       -- copia al momento de vender
    cliente_tipo_doc TEXT,
    cliente_documento TEXT,
    total REAL NOT NULL,
    pagado REAL NOT NULL,
    cambio REAL DEFAULT 0,
    turno_id TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (cliente_id) REFERENCES clientes(id),
    FOREIGN KEY (turno_id)   REFERENCES turnos(id)
  )
`).run();

const colsVentas = db.prepare('PRAGMA table_info(ventas)').all().map(c => c.name);
if (!colsVentas.includes('turno_id')) {
    db.prepare('ALTER TABLE ventas ADD COLUMN turno_id TEXT REFERENCES turnos(id)').run();
}

// ! VENTA PRODUCTOS (DETALLE)
db.prepare(`
  CREATE TABLE IF NOT EXISTS venta_productos (
    id TEXT PRIMARY KEY, 
    venta_id TEXT NOT NULL,
    producto_id TEXT NOT NULL,
    nombre TEXT NOT NULL,               -- copia del nombre
    precio REAL NOT NULL,               -- copia del precio
    cantidad INTEGER NOT NULL,
    FOREIGN KEY (venta_id) REFERENCES ventas(id),
    FOREIGN KEY (producto_id) REFERENCES productos(id)
  )
`).run();

const colsVP = db.prepare('PRAGMA table_info(venta_productos)').all().map(c => c.name);
if (!colsVP.includes('unidad')) {
    db.prepare('ALTER TABLE venta_productos ADD COLUMN unidad TEXT').run();
}

// ! VENTA PAGOS (DETALLE)
db.prepare(`
  CREATE TABLE IF NOT EXISTS venta_pagos (
    id TEXT PRIMARY KEY,
    venta_id TEXT NOT NULL,
    forma_pago_id TEXT NOT NULL,
    monto REAL NOT NULL,
    FOREIGN KEY (venta_id) REFERENCES ventas(id),
    FOREIGN KEY (forma_pago_id) REFERENCES formas_pagos(id)
  )
`).run();

const colsProd = db.prepare('PRAGMA table_info(productos)').all().map(c => c.name);
if (!colsProd.includes('tiene_variantes')) {
    db.prepare('ALTER TABLE productos ADD COLUMN tiene_variantes INTEGER DEFAULT 0').run();
}

db.prepare(`
  CREATE TABLE IF NOT EXISTS producto_variantes (
    id TEXT PRIMARY KEY NOT NULL,
    producto_id TEXT NOT NULL,
    talla TEXT NOT NULL,
    color TEXT,
    codigo_barra TEXT UNIQUE,
    stock INTEGER NOT NULL DEFAULT 0,
    precio_venta REAL,                      -- NULL = usa el del producto
    activo INTEGER DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL DEFAULT NULL,
    FOREIGN KEY (producto_id) REFERENCES productos(id)
  )
`).run();

db.prepare(`CREATE UNIQUE INDEX IF NOT EXISTS un_variante
            ON producto_variantes(producto_id, talla, COALESCE(color, ''))
            WHERE deleted_at IS NULL`).run();

const colsVP2 = db.prepare('PRAGMA table_info(venta_productos)').all().map(c => c.name);
if (!colsVP2.includes('variante_id')) db.prepare('ALTER TABLE venta_productos ADD COLUMN variante_id TEXT').run();
if (!colsVP2.includes('detalle'))     db.prepare('ALTER TABLE venta_productos ADD COLUMN detalle TEXT').run();

// ! TURNOS (CAJA)
db.prepare(`
  CREATE TABLE IF NOT EXISTS turnos (
    id TEXT PRIMARY KEY NOT NULL,
    monto_apertura REAL NOT NULL DEFAULT 0,
    abierto_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    cerrado_at DATETIME NULL,
    efectivo_esperado REAL,
    efectivo_contado  REAL,
    diferencia        REAL,
    notas TEXT
  )
`).run();

db.prepare(`CREATE UNIQUE INDEX IF NOT EXISTS un_turno_abierto
            ON turnos((1)) WHERE cerrado_at IS NULL`).run();

// ! CONFIG
db.prepare(`
  CREATE TABLE IF NOT EXISTS config_empresa (
    clave TEXT PRIMARY KEY NOT NULL,
    valor TEXT,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`).run();

// ! INVENTARIO

db.prepare(`
  CREATE TABLE IF NOT EXISTS movimientos_inventario (
    id TEXT PRIMARY KEY NOT NULL,
    producto_id TEXT NOT NULL,
    variante_id TEXT,
    tipo TEXT NOT NULL,              -- inicial | venta | ajuste
    cantidad REAL NOT NULL,          -- + entra, - sale
    saldo REAL NOT NULL,             -- stock después del movimiento
    referencia TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (producto_id) REFERENCES productos(id)
  )
`).run();
db.prepare('CREATE INDEX IF NOT EXISTS ix_mov_prod ON movimientos_inventario(producto_id, created_at)').run();

db.prepare(`
  INSERT INTO movimientos_inventario (id, producto_id, variante_id, tipo, cantidad, saldo, referencia)
  SELECT lower(hex(randomblob(16))), p.id, NULL, 'inicial', p.stock, p.stock, 'Inicio del kardex'
  FROM productos p
  WHERE p.deleted_at IS NULL AND p.tiene_variantes = 0 AND p.stock > 0
    AND NOT EXISTS (SELECT 1 FROM movimientos_inventario m WHERE m.producto_id = p.id)
`).run();

db.prepare(`
  INSERT INTO movimientos_inventario (id, producto_id, variante_id, tipo, cantidad, saldo, referencia)
  SELECT lower(hex(randomblob(16))), v.producto_id, v.id, 'inicial', v.stock, v.stock, 'Inicio del kardex'
  FROM producto_variantes v
  WHERE v.deleted_at IS NULL AND v.stock > 0
    AND NOT EXISTS (SELECT 1 FROM movimientos_inventario m WHERE m.variante_id = v.id)
`).run();

module.exports = db;