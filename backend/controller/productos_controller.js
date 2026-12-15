const db = require('../../database/db');
const { randomUUID } = require('crypto');

const { paginar } = require('../utils/paginar');
const { permiteDecimales, r3 } = require('../utils/unidades');

function getProductsPage({ q, pagina, porPagina } = {}) {
    return paginar({ tabla: 'productos', columnas: ['nombre', 'codigo_barra', 'categoria'], orden: 'nombre', q, pagina, porPagina });
}

function getProductByBarcode(codigo) {
    return db.prepare('SELECT * FROM productos WHERE codigo_barra = ? AND deleted_at IS NULL')
             .get(String(codigo ?? '').trim()) ?? null;
}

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
        unidad_medida: d.unidad_medida?.trim() || null,
        codigo_barra:  d.codigo_barra?.trim() || null,   // vacío → NULL (UNIQUE permite varios NULL)
        categoria:     d.categoria?.trim() || null,
        imagen:        d.imagen || null,
    };
}

function traducir(e) {
    if (String(e.message).includes('UNIQUE') && String(e.message).includes('codigo_barra'))
        return new Error('Ya existe un producto con ese código de barras');
    return e;
}

function createProduct(data){
    const p = limpiar(data);
    const id = randomUUID();

    try {
        db.prepare(`INSERT INTO productos 
                    (id, nombre, descripcion, precio_venta, precio_compra, stock, unidad_medida, codigo_barra, imagen, categoria)
                        VALUES (?,?,?,?,?,?,?,?,?,?)
            `).run(id, p.nombre, p.descripcion, p.precio_venta, p.precio_compra, p.stock, p.unidad_medida, p.codigo_barra, p.imagen, p.categoria)
    } catch (e){
        throw traducir(e);
    }

    return db.prepare('SELECT * FROM productos WHERE id = ?').get(id);
}

function updateProduct(id, data){
    const p = limpiar(data);

    try {
        const r = db.prepare(`UPDATE productos SET
                        nombre=?, descripcion=?, precio_venta=?, precio_compra=?, stock=?, unidad_medida=?, codigo_barra=?, imagen=?, categoria =?, updated_at=CURRENT_TIMESTAMP
                        WHERE id=? and deleted_at IS NULL
            `).run(p.nombre, p.descripcion, p.precio_venta, p.precio_compra, p.stock, p.unidad_medida, p.codigo_barra, p.imagen, p.categoria, id);

            if(r.changes === 0) throw new Error('Producto no encontrado');
    } catch (e) {
        throw traducir(e)
    } 

    return db.prepare('SELECT * FROM productos WHERE id = ?').get(id);
}

function deleteProduct(id) {
    db.prepare(`UPDATE productos SET
            activo = 0, deleted_at = CURRENT_TIMESTAMP
            WHERE id = ?
        `).run(id);
    
        return true;
}

module.exports = { getProducts, createProduct, updateProduct, deleteProduct, getProductsPage, getProductByBarcode }