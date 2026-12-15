import { useEffect, useState } from "react";
import { X } from "phosphor-react";

function Modal_Variante({ producto, enCarrito, onElegir, onCerrar }) {
    const [vars, setVars] = useState(null);
    useEffect(() => { window.api.getVariantes(producto.id).then(setVars); }, [producto.id]);

    return (
        <div data-modal onClick={onCerrar} className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 animate-fade-in">
            <div onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.key === 'Escape' && onCerrar()}
                 className="w-full max-w-xl max-h-[90vh] flex flex-col border-4 border-gray-900 dark:border-gray-100 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 animate-modal-in">

                <div className="flex items-center h-12 px-4 bg-gray-900 text-gray-100 dark:bg-gray-100 dark:text-gray-900">
                    <h2 className="font-bold truncate">{producto.nombre} · elige la talla</h2>
                    <button className="ml-auto" onClick={onCerrar}><X size={22} weight="bold" /></button>
                </div>

                <div className="p-4 overflow-y-auto grid grid-cols-4 gap-3">
                    {!vars ? <p>Cargando…</p> : vars.map(v => {
                        const libre = v.stock - enCarrito(v);
                        return (
                            <button key={v.id} disabled={libre <= 0}
                                onClick={() => { onElegir(v); onCerrar(); }}
                                className="flex flex-col items-center justify-center gap-0.5 h-24 border-3 border-gray-900 dark:border-gray-100
                                           hover:bg-gray-900 hover:text-gray-100 dark:hover:bg-gray-100 dark:hover:text-gray-900
                                           disabled:opacity-30 disabled:pointer-events-none transition">
                                <span className="text-2xl font-bold">{v.talla}</span>
                                {v.color && <span className="text-sm">{v.color}</span>}
                                <span className="text-xs">{libre > 0 ? `${libre} disp.` : 'Agotado'}</span>
                            </button>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
export default Modal_Variante;