import { useEffect, useRef } from "react";

const MAX_GAP = 50;   // ms máximos entre teclas: un lector es muy rápido, una persona no
const MIN_LEN = 4;

// El lector también escribe en el campo que tenga el foco: se quita lo que se coló.
function limpiarCampo(codigo) {
    const el = document.activeElement;
    const esCampo = el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement;
    if (esCampo && el.value.endsWith(codigo)) {
        const proto = el instanceof HTMLInputElement ? HTMLInputElement.prototype : HTMLTextAreaElement.prototype;
        Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, el.value.slice(0, -codigo.length));
        el.dispatchEvent(new Event('input', { bubbles: true }));    // para que React se entere
    }
}

export function useBarcodeScanner(onScan, { enabled = true, ignorar } = {}) {
    const cb = useRef(onScan);
    const omitir = useRef(ignorar);
    useEffect(() => { cb.current = onScan; omitir.current = ignorar; });

    useEffect(() => {
        if (!enabled) return;
        let buffer = '';
        let ultimo = 0;

        const onKeyDown = (e) => {
            if (e.ctrlKey || e.altKey || e.metaKey) return;
            if (omitir.current?.()) { buffer = ''; return; }

            const ahora = performance.now();
            if (ahora - ultimo > MAX_GAP) buffer = '';       // pausa larga: era una persona tecleando
            ultimo = ahora;

            if (e.key === 'Enter') {
                if (buffer.length >= MIN_LEN) {
                    e.preventDefault();
                    const codigo = buffer;
                    buffer = '';
                    limpiarCampo(codigo);
                    cb.current(codigo);
                }
                buffer = '';
                return;
            }
            if (e.key.length === 1) buffer += e.key;
        };

        window.addEventListener('keydown', onKeyDown, true);
        return () => window.removeEventListener('keydown', onKeyDown, true);
    }, [enabled]);
}