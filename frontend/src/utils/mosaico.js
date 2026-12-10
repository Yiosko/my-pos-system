// Lienzo de referencia: pantalla completa
export const REF = { w: 1920, h: 1080 };
export const MOSAICO = { ancho: 808, alto: 480 };

// el mosaico va centrado en la zona
const OX = (REF.w - MOSAICO.ancho) / 2;   // 556
const OY = (REF.h - MOSAICO.alto) / 2;    // 300

const TILES_BASE = [
    { n: 'Ventas',           x: 0,   y: 0,   w: 316, h: 480 },
    { n: 'Almacén',          x: 328, y: 0,   w: 316, h: 234 },
    { n: 'Cuenta',           x: 656, y: 0,   w: 152, h: 152 },
    { n: 'Caja',             x: 328, y: 246, w: 316, h: 234 },
    { n: 'Código de barras', x: 656, y: 164, w: 152, h: 152 },
    { n: 'Clientes',         x: 656, y: 328, w: 152, h: 152 },
];
export const TILES = TILES_BASE.map(t => ({ ...t, x: t.x + OX, y: t.y + OY }));

// parte que se ve siempre, desde 1.6:1 hasta 2.1:1 de proporción de ventana
export const ZONA_SEGURA = { x: 96, y: 83, w: 1728, h: 914 };

// ---------- almacenamiento ----------
const CLAVE = 'mosaico_fondo';
const CLAVE_OP = 'mosaico_opacidad';

export const leerFondo = () => { try { return localStorage.getItem(CLAVE); } catch { return null; } };

export const guardarFondo = (dataUrl) => {
    try {
        dataUrl ? localStorage.setItem(CLAVE, dataUrl) : localStorage.removeItem(CLAVE);
        return true;
    } catch { return false; }
};

export const leerOpacidad = () => {
    try {
        const v = Number(localStorage.getItem(CLAVE_OP));
        return v >= 0.1 && v <= 1 ? v : 0.35;
    } catch { return 0.35; }
};

export const guardarOpacidad = (v) => {
    try { localStorage.setItem(CLAVE_OP, String(v)); } catch {}
};

// ---------- plantilla descargable (PNG transparente 1920x1080) ----------
export function descargarPlantilla() {
    const c = document.createElement('canvas');
    c.width = REF.w;
    c.height = REF.h;
    const g = c.getContext('2d');
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.lineWidth = 3;

    // zona segura
    const z = ZONA_SEGURA;
    g.setLineDash([16, 10]);
    g.strokeStyle = '#0284c7';
    g.strokeRect(z.x, z.y, z.w, z.h);
    g.fillStyle = '#0369a1';
    g.font = 'bold 22px sans-serif';
    g.textAlign = 'left';
    g.fillText('ZONA SEGURA: lo que siempre se ve. Pon aquí lo importante.', z.x + 16, z.y + 24);
    g.fillText('Medida: 1920 × 1080 px', z.x + 16, z.y + 52);
    g.textAlign = 'center';

    // mosaico centrado
    for (const t of TILES) {
        g.fillStyle = 'rgba(217, 70, 239, 0.15)';
        g.fillRect(t.x, t.y, t.w, t.h);

        g.setLineDash([8, 6]);
        g.strokeStyle = '#d946ef';
        g.strokeRect(t.x + 1, t.y + 1, t.w - 2, t.h - 2);

        g.fillStyle = '#a21caf';
        g.font = `bold ${t.w < 200 ? 14 : 22}px sans-serif`;
        g.fillText(t.n, t.x + t.w / 2, t.y + t.h / 2);
    }

    c.toBlob((blob) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'plantilla-fondo.png';
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    });
}

// ---------- imagen subida: se reduce (sin recortar) y se guarda como JPG ----------
export function procesarImagen(file) {
    return new Promise((resolve, reject) => {
        const url = URL.createObjectURL(file);
        const img = new Image();

        img.onload = () => {
            const r = Math.min(1, REF.w / img.width, REF.h / img.height);   // solo reduce si es más grande
            const w = Math.round(img.width * r);
            const h = Math.round(img.height * r);

            const c = document.createElement('canvas');
            c.width = w; c.height = h;
            const g = c.getContext('2d');
            g.fillStyle = '#fff';                    // un PNG transparente no debe quedar negro en JPG
            g.fillRect(0, 0, w, h);
            g.drawImage(img, 0, 0, w, h);

            URL.revokeObjectURL(url);
            resolve(c.toDataURL('image/jpeg', 0.82));
        };
        img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('No se pudo leer la imagen')); };
        img.src = url;
    });
}