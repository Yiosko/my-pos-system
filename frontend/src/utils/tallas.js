const rango = (a, b, paso = 1) =>
    Array.from({ length: Math.floor((b - a) / paso) + 1 }, (_, i) => String(a + i * paso));

export const SISTEMAS_TALLA = [
    { id: 'unica',      nombre: 'Talla única',                tallas: ['Única'] },
    { id: 'letras',     nombre: 'Letras (XS – XXL)',          tallas: ['XS', 'S', 'M', 'L', 'XL', 'XXL'] },
    { id: 'numerica',   nombre: 'Numérica adulto (28 – 44)',  tallas: rango(28, 44, 2) },
    { id: 'infantil',   nombre: 'Infantil (2 – 16)',          tallas: rango(2, 16, 2) },
    { id: 'calzado_eu', nombre: 'Calzado europeo (35 – 47)',  tallas: rango(35, 47) },
    { id: 'calzado_us', nombre: 'Calzado americano (5 – 13)', tallas: rango(5, 13).map(t => `US ${t}`) },
    { id: 'otra',       nombre: 'Personalizada',              tallas: [] },
];

export const etiquetaVariante = (v) =>
    [v.talla && (v.talla === 'Única' ? 'Talla única' : `Talla ${v.talla}`), v.color].filter(Boolean).join(' · ');