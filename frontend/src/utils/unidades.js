export const UNIDADES = [
    { id: 'UND', nombre: 'Unidad' },
    { id: 'KG',  nombre: 'Kilogramo (kg)' },
    { id: 'G',   nombre: 'Gramo (g)' },
    { id: 'LB',  nombre: 'Libra (lb)' },
    { id: 'L',   nombre: 'Litro (L)' },
    { id: 'ML',  nombre: 'Mililitro (ml)' },
];

const DECIMALES = new Set(['KG', 'G', 'GR', 'LB', 'L', 'LT', 'ML', 'M', 'MT']);
export const permiteDecimales = (u) => DECIMALES.has(String(u ?? '').trim().toUpperCase());

export const r2 = (n) => Math.round(n * 100) / 100;
export const r3 = (n) => Math.round(n * 1000) / 1000;

export const fmtCantidad = (n) => Number(n).toLocaleString('es-CO', { maximumFractionDigits: 3 });
export const etiquetaUnidad = (u) => {
    const x = String(u ?? '').trim().toUpperCase();
    return !x || x === 'UND' ? '' : x.toLowerCase();
};