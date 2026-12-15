export const MODELOS = [
    { id: 'general',   nombre: 'Tienda general',       descr: 'Minimercado, papelería, ferretería, droguería…',
      flags: { usa_variantes: '0', vende_por_peso: '0', usa_paquetes: '0' } },
    { id: 'ropa',      nombre: 'Ropa y calzado',       descr: 'Tallas, colores y referencias por producto.',
      flags: { usa_variantes: '1', vende_por_peso: '0', usa_paquetes: '0' } },
    { id: 'alimentos', nombre: 'Alimentos y bebidas',  descr: 'Heladería, frutería, panadería, cafetería: venta por peso o por paquete.',
      flags: { usa_variantes: '0', vende_por_peso: '1', usa_paquetes: '1' } },
    { id: 'personalizado', nombre: 'Personalizado',    descr: 'Activa solo lo que necesites.', flags: null },
];

export const MODULOS = [
    { k: 'usa_variantes',  nombre: 'Tallas y variantes',     descr: 'Un producto con varias referencias (talla, color).', listo: false },
    { k: 'vende_por_peso', nombre: 'Venta por peso',         descr: 'Cantidades con decimales: kg, g, L.',               listo: false },
    { k: 'usa_paquetes',   nombre: 'Paquetes y presentaciones', descr: 'Cajas o paquetes que descuentan varias unidades.', listo: false },
];