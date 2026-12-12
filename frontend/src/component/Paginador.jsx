import { CaretLeft, CaretRight, CaretDoubleLeft, CaretDoubleRight } from "phosphor-react";

const btn = `h-9 w-9 flex items-center justify-center
             text-gray-100 dark:text-gray-800 transition
             hover:bg-gray-50 hover:text-gray-800 hover:dark:bg-gray-800 hover:dark:text-gray-100
             disabled:opacity-30 disabled:pointer-events-none`;

function Paginador({ pagina, paginas, total, onCambiar, etiqueta = '' }) {
    return (
        <div className="shrink-0 flex items-center justify-center gap-2 h-12 px-3 bg-gray-900 dark:bg-gray-100 text-gray-100 dark:text-gray-800">
            <button onClick={() => onCambiar(1)} disabled={pagina <= 1} title="Primera página" className={btn}>
                <CaretDoubleLeft size={18} />
            </button>
            <button onClick={() => onCambiar(pagina - 1)} disabled={pagina <= 1} title="Anterior" className={btn}>
                <CaretLeft size={18} />
            </button>

            <div className="min-w-24 text-center leading-tight">
                <p className="font-bold">{pagina} / {paginas}</p>
                <p className="text-[11px] opacity-70">{total} {etiqueta}</p>
            </div>

            <button onClick={() => onCambiar(pagina + 1)} disabled={pagina >= paginas} title="Siguiente" className={btn}>
                <CaretRight size={18} />
            </button>
            <button onClick={() => onCambiar(paginas)} disabled={pagina >= paginas} title="Última página" className={btn}>
                <CaretDoubleRight size={18} />
            </button>
        </div>
    );
}
export default Paginador;