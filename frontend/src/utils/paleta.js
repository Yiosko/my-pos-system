const PASOS = { 50: 97, 100: 94, 200: 88, 300: 80, 400: 66, 500: 52, 600: 42, 700: 32, 800: 22, 900: 14 };

export const PALETAS = [
    { id: 'gris',     nombre: 'Gris',          h: null },          // predeterminada: no toca nada
    { id: 'azul',     nombre: 'Azul pálido',   h: 210, s: 35 },
    { id: 'rojo',     nombre: 'Rojo pálido',   h: 355, s: 30 },
    { id: 'verde',    nombre: 'Verde pálido',  h: 140, s: 25 },
    { id: 'amarillo', nombre: 'Amarillo pálido', h: 48, s: 40 },
    { id: 'cafe',     nombre: 'Café',          h: 28,  s: 28 },
];

const color = (p, paso) => `hsl(${p.h} ${p.s}% ${PASOS[paso]}%)`;

const GRIS_MUESTRA = ['#f3f4f6', '#d1d5db', '#6b7280', '#374151', '#111827'];
export const muestra = (p) =>
    p.h == null ? GRIS_MUESTRA : [100, 300, 500, 700, 900].map(k => color(p, k));

export const leerPaleta = () => {
    try { return localStorage.getItem('paleta') || 'gris'; } catch { return 'gris'; }
};

export function aplicarPaleta(id) {
    const p = PALETAS.find(x => x.id === id) ?? PALETAS[0];
    const root = document.documentElement;

    for (const paso of Object.keys(PASOS)) {
        if (p.h == null) root.style.removeProperty(`--color-gray-${paso}`);     // vuelve al gris original
        else             root.style.setProperty(`--color-gray-${paso}`, color(p, paso));
    }
    try { localStorage.setItem('paleta', p.id); } catch {}
}