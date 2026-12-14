import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { useBarcodeScanner } from "../hooks/useBarcodeScanner";
import { beep } from "../utils/beep";
import { msgError } from "../utils/format";

const Ctx = createContext(null);
export const useEscaner = () => useContext(Ctx);

export function EscanerProvider({ children }) {
    const navigate = useNavigate();
    const { pathname } = useLocation();

    const [aviso, setAviso] = useState(null);       // { ok, texto }
    const [cola, setCola] = useState([]);           // productos escaneados que esperan al carrito
    const paso = useRef(0);                         // paso actual de la venta (0 = no estás en la venta)

    const mostrar = useCallback((ok, texto) => { beep(ok); setAviso({ ok, texto }); }, []);
    const vaciar = useCallback(() => setCola([]), []);
    const informarPaso = useCallback((n) => { paso.current = n; }, []);

    useEffect(() => {
        if (!aviso) return;
        const t = setTimeout(() => setAviso(null), 2200);
        return () => clearTimeout(t);
    }, [aviso]);

    const alEscanear = async (codigo) => {
        if (pathname === '/bienvenida') return;
        if (document.querySelector('[data-modal]')) return;           // hay un modal abierto: que el código vaya al campo

        const enVenta = pathname === '/create-invoice';
        if (enVenta && paso.current !== 1) return mostrar(false, 'Vuelve al paso 1 para agregar productos');

        try {
            const p = await window.api.getProductByBarcode(codigo);
            if (!p) return mostrar(false, `No existe un producto con el código ${codigo}`);

            if (!enVenta) {
                const turno = await window.api.getTurno();
                if (!turno) return mostrar(false, 'Abre un turno de caja para vender');
                navigate('/create-invoice');
            }
            setCola(q => [...q, p]);
        } catch (e) { mostrar(false, msgError(e)); }
    };

    const bloqueado = () => pathname === '/bienvenida' || !!document.querySelector('[data-modal]');
    useBarcodeScanner(alEscanear, { ignorar: bloqueado });
    useEffect(() => window.api.onBarcode(alEscanear));

    return (
        <Ctx.Provider value={{ cola, vaciar, informarPaso, mostrar }}>
            {children}
            {aviso && (
                <div className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-[60] px-5 py-3 font-bold text-white shadow-lg animate-fade-in
                                ${aviso.ok ? 'bg-green-700' : 'bg-red-700'}`}>
                    {aviso.texto}
                </div>
            )}
        </Ctx.Provider>
    );
}