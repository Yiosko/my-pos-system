import { useState } from "react";
import { TEXTOS, BORDES, leerTexto, leerBorde, aplicarTexto, aplicarBorde } from "../../utils/apariencia";

function Opciones({ lista, valor, onElegir }) {
    return (
        <div className="flex gap-2">
            {lista.map(o => (
                <button key={o.nombre} onClick={() => onElegir(o.f)}
                    className={`flex-1 h-11 text-sm font-semibold border-2 border-gray-900 dark:border-gray-100 transition
                        ${valor === o.f
                            ? 'bg-gray-900 text-gray-100 dark:bg-gray-100 dark:text-gray-900'
                            : 'hover:bg-gray-200 dark:hover:bg-gray-700'}`}>
                    {o.nombre}
                </button>
            ))}
        </div>
    );
}

function Resolucion() {
    const [texto, setTexto] = useState(leerTexto);
    const [borde, setBorde] = useState(leerBorde);

    const elegirTexto = (f) => { aplicarTexto(f); setTexto(f); };
    const elegirBorde = (f) => { aplicarBorde(f); setBorde(f); };
    const restablecer = () => { elegirTexto(1); elegirBorde(1); };

    return (
        <section className="max-w-xl flex flex-col gap-6">
            <h2 className="text-xl font-bold">Resolución</h2>

            <div className="flex flex-col gap-2">
                <p className="font-semibold">Tamaño de letra</p>
                <Opciones lista={TEXTOS} valor={texto} onElegir={elegirTexto} />
            </div>

            <div className="flex flex-col gap-2">
                <p className="font-semibold">Grosor de bordes</p>
                <Opciones lista={BORDES} valor={borde} onElegir={elegirBorde} />
            </div>

            {/* vista previa: usa los mismos estilos que el resto de la app */}
            <div className="border-3 border-gray-800 dark:border-gray-100 p-4 flex flex-col gap-2">
                <p className="text-xs text-gray-500 dark:text-gray-400">Vista previa</p>
                <p className="text-sm">Texto pequeño de ejemplo</p>
                <p>Texto normal de ejemplo</p>
                <p className="text-xl font-bold">Título de ejemplo</p>
                <button className="mt-2 h-10 font-bold border-2 border-gray-900 dark:border-gray-100">Botón de ejemplo</button>
            </div>

            <button onClick={restablecer} className="self-start text-sm underline">Restablecer valores</button>
        </section>
    );
}

export default Resolucion;