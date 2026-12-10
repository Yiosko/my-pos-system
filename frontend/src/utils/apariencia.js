// tamaños base de Tailwind v4, en rem
const TEXTO_BASE = {
    xs: 0.75, sm: 0.875, base: 1, lg: 1.125, xl: 1.25, '2xl': 1.5,
    '3xl': 1.875, '4xl': 2.25, '5xl': 3, '6xl': 3.75, '7xl': 4.5, '8xl': 6, '9xl': 8,
};

export const TEXTOS = [
    { nombre: 'Pequeño',    f: 0.9 },
    { nombre: 'Normal',     f: 1 },
    { nombre: 'Grande',     f: 1.15 },
    { nombre: 'Muy grande', f: 1.3 },
];

export const BORDES = [
    { nombre: 'Finos',         f: 0.5 },
    { nombre: 'Normales',      f: 1 },
    { nombre: 'Gruesos',       f: 1.5 },
    { nombre: 'Extra gruesos', f: 2 },
];

const leer = (clave) => {
    try { const v = Number(localStorage.getItem(clave)); return v > 0 ? v : 1; } catch { return 1; }
};
const guardar = (clave, v) => { try { localStorage.setItem(clave, String(v)); } catch {} };

export const leerTexto = () => leer('escala_texto');
export const leerBorde = () => leer('escala_borde');

export function aplicarTexto(f) {
    const root = document.documentElement;
    for (const [k, rem] of Object.entries(TEXTO_BASE)) {
        if (f === 1) root.style.removeProperty(`--text-${k}`);          // vuelve al valor original
        else         root.style.setProperty(`--text-${k}`, `${(rem * f).toFixed(4)}rem`);
    }
    guardar('escala_texto', f);
}

export function aplicarBorde(f) {
    const root = document.documentElement;
    if (f === 1) root.style.removeProperty('--borde');
    else         root.style.setProperty('--borde', String(f));
    guardar('escala_borde', f);
}

export const aplicarApariencia = () => { aplicarTexto(leerTexto()); aplicarBorde(leerBorde()); };