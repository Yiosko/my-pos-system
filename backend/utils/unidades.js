const DECIMALES = new Set(['KG', 'G', 'GR', 'LB', 'L', 'LT', 'ML', 'M', 'MT']);

const permiteDecimales = (unidad) => DECIMALES.has(String(unidad ?? '').trim().toUpperCase());
const r2 = (n) => Math.round(n * 100) / 100;
const r3 = (n) => Math.round(n * 1000) / 1000;

module.exports = { permiteDecimales, r2, r3 };