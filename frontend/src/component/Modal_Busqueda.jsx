import { useEffect, useState } from "react";
import { MagnifyingGlass, X } from "phosphor-react";
import { usePaginado } from "../hooks/usePaginado";
import Paginador from "./Paginador";

function Modal_Busqueda({ titulo, placeholder, fetcher, renderFila, onElegir, onCerrar, cerrarAlElegir = true, porPagina = 6, textoInicial = '' }) {
    const { filas, total, q, cargando, pagina, paginas, setPagina, texto, setTexto } = usePaginado(fetcher, porPagina, textoInicial);
    const [sel, setSel] = useState(0);


    const elegir = (item) => { onElegir(item); if (cerrarAlElegir) onCerrar(); };

    const onKeyDown = (e) => {
        if (e.key === 'Escape')         onCerrar();
        else if (e.key === 'ArrowDown') { e.preventDefault(); setSel(s => Math.min(s + 1, filas.length - 1)); }
        else if (e.key === 'ArrowUp')   { e.preventDefault(); setSel(s => Math.max(s - 1, 0)); }
        else if (e.key === 'Enter' && filas[sel] && texto.trim() === q.trim() && !cargando) elegir(filas[sel]);
    };

    return (
        <div data-modal onClick={onCerrar} className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 animate-fade-in">
            <div onClick={(e) => e.stopPropagation()} onKeyDown={onKeyDown}
                 className="flex flex-col w-full max-w-xl min-w-[80vw] max-h-[90vh] border-4 border-gray-900 dark:border-gray-100 bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100 animate-modal-in">

                <div className="shrink-0 flex items-center justify-between h-12 px-4 bg-gray-900 text-gray-100 dark:bg-gray-100 dark:text-gray-900">
                    <h2 className="font-bold text-lg">{titulo}</h2>
                    <button onClick={onCerrar}><X size={22} weight="bold" /></button>
                </div>

                <div className="shrink-0 flex items-center gap-2 p-3 border-b-2 border-gray-900 dark:border-gray-100">
                    <MagnifyingGlass size={22} />
                    <input autoFocus value={texto} onChange={(e) => setTexto(e.target.value)} placeholder={placeholder}
                        className="flex-1 h-10 px-2 bg-transparent focus:outline-0" />
                </div>

                <div className="flex-1 min-h-[40vh] overflow-y-auto">
                    {filas.length === 0
                        ? <p className="p-8 text-center text-gray-500 dark:text-gray-400">Sin resultados</p>
                        : filas.map((item, i) => (
                            <button key={item.id} onClick={() => elegir(item)} onMouseEnter={() => setSel(i)}
                                className={`w-full flex items-center gap-3 px-4 py-3 text-left border-b border-gray-300 dark:border-gray-700 transition
                                    ${i === sel ? 'bg-gray-900 text-gray-100 dark:bg-gray-100 dark:text-gray-900' : ''}`}>
                                {renderFila(item)}
                            </button>
                        ))}
                </div>

                <Paginador pagina={pagina} paginas={paginas} total={total} onCambiar={setPagina} />
            </div>
        </div>
    );
}
export default Modal_Busqueda;