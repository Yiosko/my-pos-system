export async function procesarLogo(file, { ancho = 320, ajuste = 0, tramado = false } = {}) {
    const img = await createImageBitmap(file);
    const esc = Math.min(1, ancho / img.width);
    const w = Math.max(1, Math.round(img.width * esc));
    const h = Math.max(1, Math.round(img.height * esc));

    const cv = document.createElement('canvas');
    cv.width = w; cv.height = h;
    const ctx = cv.getContext('2d', { willReadFrequently: true });
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);

    const px = ctx.getImageData(0, 0, w, h);
    const d = px.data;
    const gris = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++) gris[i] = 0.299 * d[i * 4] + 0.587 * d[i * 4 + 1] + 0.114 * d[i * 4 + 2] + ajuste;

    if (tramado) {
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
            const i = y * w + x;
            const nuevo = gris[i] < 128 ? 0 : 255;
            const err = gris[i] - nuevo;
            gris[i] = nuevo;
            if (x + 1 < w)              gris[i + 1]     += err * 7 / 16;
            if (y + 1 < h) {
                if (x > 0)              gris[i + w - 1] += err * 3 / 16;
                                        gris[i + w]     += err * 5 / 16;
                if (x + 1 < w)          gris[i + w + 1] += err * 1 / 16;
            }
        }
    }

    for (let i = 0; i < w * h; i++) {
        const v = gris[i] < 128 ? 0 : 255;
        d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = v;
        d[i * 4 + 3] = 255;
    }
    ctx.putImageData(px, 0, 0);
    return cv.toDataURL('image/png');
}