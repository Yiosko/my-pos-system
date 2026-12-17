const db = require('../../database/db');
const { randomUUID } = require('crypto');

const { paginar } = require('../utils/paginar');
const { permiteDecimales, r3 } = require('../utils/unidades');
const { getVariantes, guardarVariantes, codigoEnUso } = require('./variantes_controller');
const { registrarMov } = require('./inventario_controller');

function getProductsPage({ q, pagina, porPagina } = {}) {
    return paginar({ tabla: 'productos', columnas: ['nombre', 'codigo_barra', 'categoria'], orden: 'nombre', q, pagina, porPagina });
}

function getProductByBarcode(codigo) {
    const c = String(codigo ?? '').trim();
    if (!c) return null;

    const v = db.prepare('SELECT * FROM producto_variantes WHERE codigo_barra = ? AND deleted_at IS NULL').get(c);
    if (v) {
        const p = db.prepare('SELECT * FROM productos WHERE id = ? AND deleted_at IS NULL').get(v.producto_id);
        return p ? { ...p, variante: v } : null;
    }
    return db.prepare('SELECT * FROM productos WHERE codigo_barra = ? AND deleted_at IS NULL').get(c) ?? null;
}

const getProducto = (id) => db.prepare('SELECT * FROM productos WHERE id = ?').get(id);

const crear = db.transaction((data) => {
    const p = limpiar(data);
    if (codigoEnUso(p.codigo_barra)) throw new Error('Ya existe un producto con ese código de barras');
    const id = randomUUID();

    db.prepare(`INSERT INTO productos
                (id, nombre, descripcion, precio_venta, precio_compra, stock, unidad_medida, codigo_barra, imagen, categoria)
                    VALUES (?,?,?,?,?,?,?,?,?,?)`)
      .run(id, p.nombre, p.descripcion, p.precio_venta, p.precio_compra, p.stock, p.unidad_medida, p.codigo_barra, p.imagen, p.categoria);

    if (Array.isArray(data.variantes)) guardarVariantes(id, data.variantes);

    if (!data.variantes?.length && p.stock > 0)
    registrarMov({ productoId: id, tipo: 'inicial', cantidad: p.stock, saldo: p.stock, referencia: 'Producto nuevo' });

    return getProducto(id);
});

const actualizar = db.transaction((id, data) => {
    const p = limpiar(data);
    if (codigoEnUso(p.codigo_barra, { productoId: id })) throw new Error('Ya existe un producto con ese código de barras');

    const antes = db.prepare('SELECT stock FROM productos WHERE id = ? AND deleted_at IS NULL').get(id);

    const r = db.prepare(`UPDATE productos SET
                    nombre=?, descripcion=?, precio_venta=?, precio_compra=?, stock=?, unidad_medida=?, codigo_barra=?, imagen=?, categoria=?, updated_at=CURRENT_TIMESTAMP
                    WHERE id=? AND deleted_at IS NULL`)
        .run(p.nombre, p.descripcion, p.precio_venta, p.precio_compra, p.stock, p.unidad_medida, p.codigo_barra, p.imagen, p.categoria, id);
    if (r.changes === 0) throw new Error('Producto no encontrado');

    if (Array.isArray(data.variantes)) guardarVariantes(id, data.variantes);

    const despues = getProducto(id);
    if (antes && !despues.tiene_variantes && despues.stock !== antes.stock)
        registrarMov({ productoId: id, tipo: 'ajuste', cantidad: r3(despues.stock - antes.stock), saldo: despues.stock, referencia: 'Edición de producto' });
    
    return despues;
});

function getProducts (){
    return db.prepare('SELECT * FROM productos').all();
}

function limpiar (d) {
    const nombre = String(d.nombre ?? '').trim();
    const precio_venta = Number(d.precio_venta);
    const precio_compra = Number(d.precio_compra || 0);
    const unidad_medida = String(d.unidad_medida ?? '').trim().toUpperCase() || 'UND';
    const stockNum = Number(d.stock || 0);
    const stock = permiteDecimales(unidad_medida) ? r3(stockNum) : Math.trunc(stockNum);

    if(!nombre) throw Error('El nombre del producto es obligatorio');
    if (!(precio_venta >= 0)) throw new Error('El precio de venta no es válido');
    if(stock < 0) throw Error('El stock no puede ser negativo');

    return {
        nombre, precio_venta, precio_compra, stock,
        descripcion:   d.descripcion?.trim() || null,
        unidad_medida: unidad_medida,
        codigo_barra:  d.codigo_barra?.trim() || null,   // vacío → NULL (UNIQUE permite varios NULL)
        categoria:     d.categoria?.trim() || null,
        imagen:        d.imagen || null,
    };
}

function traducir(e) {
    if (String(e.message).includes('un_variante')) return new Error('Hay tallas repetidas (misma talla y color).');
    if (String(e.message).includes('UNIQUE') && String(e.message).includes('codigo_barra'))
        return new Error('Ya existe un producto con ese código de barras');
    return e;
}

function createProduct(data) { 
    try { 
        return crear(data); 
    }catch (e) {
         throw traducir(e); 
    } 
}

function updateProduct(id, data) { 
    try { 
        return actualizar(id, data); 
    } catch (e) {
        throw traducir(e); 
    } 
}


function deleteProduct(id) {
    db.transaction(() => {
        db.prepare(`UPDATE productos SET activo = 0, deleted_at = CURRENT_TIMESTAMP, codigo_barra = NULL WHERE id = ?`).run(id);
        db.prepare(`UPDATE producto_variantes SET activo = 0, deleted_at = CURRENT_TIMESTAMP, codigo_barra = NULL WHERE producto_id = ?`).run(id);
    })();
    return true;
}

module.exports = { getProducts, createProduct, updateProduct, deleteProduct, getProductsPage, getProductByBarcode }