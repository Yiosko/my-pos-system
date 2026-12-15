import { useEffect, useRef, useState } from "react";
import { X } from "phosphor-react";
import { fmtCantidad, etiquetaUnidad, r2, r3 } from "../../../utils/unidades";

const COP = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 });

function Modal_Cantidad({ producto, disponible, onAceptar, onCerrar }) {
    const [valor, setValor] = useState('');
    const ref = useRef(null);
    useEffect(() => { ref.current?.focus(); }, []);

    const unidad = etiquetaUnidad(producto.unidad_medida);
    const cantidad = r3(Number(valor));
    const excede = cantidad > disponible;
    const valida = cantidad > 0 && !excede;

    const aceptar = () => { if (!valida) return; onAceptar(cantidad); onCerrar(); };

    return (
        <div data-modal onClick={onCerrar} className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 animate-fade-in">
            <div onClick={(e) => e.stopPropagation()}
                 onKeyDown={(e) => { if (e.key === 'Escape') onCerrar(); if (e.key === 'Enter') aceptar(); }}
                 className="w-full max-w-sm flex flex-col border-4 border-gray-900 dark:border-gray-100 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 animate-modal-in">

                <div className="flex items-center h-12 px-4 bg-gray-900 text-gray-100 dark:bg-gray-100 dark:text-gray-900">
                    <h2 className="font-bold truncate">{producto.nombre}</h2>
                    <button className="ml-auto" onClick={onCerrar}><X size={22} weight="bold" /></button>
                </div>

                <div className="flex flex-col gap-3 p-4">
                    <p className="text-sm">{COP.format(producto.precio_venta)} por {unidad} · disponible: {fmtCantidad(disponible)} {unidad}</p>

                    <label className="flex flex-col gap-1 text-sm font-semibold">
                        Cantidad ({unidad})
                        <input ref={ref} type="number" min="0" step="0.001" value={valor} onChange={(e) => setValor(e.target.value)}
                               className="h-12 px-2 text-xl border-2 border-gray-900 dark:border-gray-100 bg-transparent focus:outline-0" />
                    </label>

                    {excede && <p className="text-sm font-semibold text-red-600">No hay tanto stock.</p>}
                    <p className="text-lg font-bold">Subtotal: {COP.format(valida ? r2(cantidad * producto.precio_venta) : 0)}</p>
                </div>

                <div className="flex gap-3 p-4 border-t-2 border-gray-900 dark:border-gray-100">
                    <button onClick={onCerrar} className="ml-auto px-6 h-11 font-bold border-2 border-gray-900 dark:border-gray-100">Cancelar</button>
                    <button onClick={aceptar} disabled={!valida} className="px-6 h-11 font-bold bg-gray-900 text-gray-100 dark:bg-gray-100 dark:text-gray-900 disabled:opacity-40">Agregar</button>
                </div>
            </div>
        </div>
    );
}
export default Modal_Cantidad;