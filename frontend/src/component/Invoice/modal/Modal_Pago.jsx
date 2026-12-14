import { X } from "phosphor-react";
import { useState } from "react";

const esEfectivo = (m) => m.nombre.toLowerCase() === 'efectivo';

function Modal_Pago({ metodos, valorPagar, pagosIniciales, onGuardar, onCerrar }) {
    const [lineas, setLineas] = useState(pagosIniciales);   // [{ metodoId, nombre, monto }]

    const pagado = lineas.reduce((a, l) => a + l.monto, 0);
    const faltante = Math.max(valorPagar - pagado, 0);
    const hayEfectivo = lineas.some(l => l.nombre.toLowerCase() === 'efectivo');
    const noEfectivo = lineas
        .filter(l => l.nombre.toLowerCase() !== 'efectivo')
        .reduce((a, l) => a + l.monto, 0);
    const cambio = hayEfectivo ? Math.max(pagado - valorPagar, 0) : 0;

    // válido: cubre el total y lo que no es efectivo no se pasa
    const valido = lineas.length > 0 && pagado >= valorPagar && noEfectivo <= valorPagar;

    const agregar = (m) => {
        if (lineas.some(l => l.metodoId === m.id)) return;
        setLineas(prev => [...prev, { metodoId: m.id, nombre: m.nombre, monto: faltante }]);
    };

    const cambiarMonto = (metodoId, texto) => {
        const monto = Math.max(Number(texto) || 0, 0);
        setLineas(prev => prev.map(l => l.metodoId === metodoId ? { ...l, monto } : l));
    };

    const quitar = (metodoId) => setLineas(prev => prev.filter(l => l.metodoId !== metodoId));

    const guardar = () => {
        if (!valido) return;
        onGuardar(lineas);
        onCerrar();
    };

    return (
        <div data-modal onClick={onCerrar} className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
            <div onClick={(e) => e.stopPropagation()}
                 className="relative w-full max-w-4xl h-[28rem] grid grid-cols-12 border-4 border-gray-900 dark:border-gray-100 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 animate-modal-in">

                <button onClick={onCerrar} title="Cerrar" className="absolute top-2 right-2 p-1 z-10">
                    <X size={20} weight="bold" />
                </button>

                {/* IZQUIERDA: formas de pago */}
                <section className="col-span-7 p-6 flex flex-col gap-4">
                    <h2 className="text-2xl font-bold">Formas de pago</h2>

                    {metodos.length === 0 ? (
                        <p className="text-gray-500 dark:text-gray-400">No hay formas de pago</p>
                    ) : (
                        <div className="grid grid-cols-2 gap-3">
                            {metodos.map(m => {
                                const usado = lineas.some(l => l.metodoId === m.id);
                                return (
                                    <button key={m.id} onClick={() => agregar(m)}
                                        className={`h-20 border-3 text-lg font-bold transition border-gray-900 dark:border-gray-100
                                            ${usado
                                                ? 'bg-gray-900 text-gray-100 dark:bg-gray-100 dark:text-gray-900'
                                                : 'hover:bg-gray-200 dark:hover:bg-gray-800'}`}>
                                        {m.nombre}
                                    </button>
                                );
                            })}
                        </div>
                    )}
                </section>

                {/* DERECHA: barra lateral */}
                <aside className="col-span-5 flex flex-col border-l-4 border-gray-900 dark:border-gray-100">

                    <div className="bg-gray-900 text-gray-100 dark:bg-gray-100 dark:text-gray-900 px-4 h-12 flex items-center font-bold">
                        Pagos de esta venta
                    </div>

                    <div className="flex-1 overflow-y-auto p-2">
                        {lineas.length === 0 ? (
                            <p className="text-center mt-8 text-gray-500 dark:text-gray-400">Selecciona una forma de pago</p>
                        ) : lineas.map(l => (
                            <div key={l.metodoId} className="grid grid-cols-[1fr_auto_auto] items-center gap-2 p-2 border-b border-gray-300 dark:border-gray-700">
                                <span className="font-semibold">{l.nombre}</span>
                                <input type="number" min="0" value={l.monto}
                                    onChange={(e) => cambiarMonto(l.metodoId, e.target.value)}
                                    className="w-28 p-1 text-right border-2 border-gray-900 dark:border-gray-100 bg-transparent focus:outline-0" />
                                <button onClick={() => quitar(l.metodoId)} title="Quitar" className="px-2 text-red-500">✕</button>
                            </div>
                        ))}
                    </div>

                    <div className="p-3 border-t-2 border-gray-900 dark:border-gray-100 text-sm flex flex-col gap-1">
                        <div className="flex justify-between"><span>Total</span><b>${valorPagar.toFixed(2)}</b></div>
                        <div className="flex justify-between"><span>Pagado</span><b>${pagado.toFixed(2)}</b></div>
                        <div className="flex justify-between"><span>Faltante</span><b>${faltante.toFixed(2)}</b></div>
                        <div className="flex justify-between"><span>Cambio</span><b>${cambio.toFixed(2)}</b></div>
                        {noEfectivo > valorPagar && (
                            <p className="text-red-500">Tarjeta/transferencia no pueden superar el total.</p>
                        )}
                    </div>

                    <div className="grid grid-cols-2 gap-2 p-3">
                        <button onClick={onCerrar} className="py-2 border-3 font-bold border-gray-900 dark:border-gray-100">Cancelar</button>
                        <button onClick={guardar} disabled={!valido}
                            className="py-2 font-bold bg-gray-900 text-gray-100 dark:bg-gray-100 dark:text-gray-900 disabled:opacity-40 disabled:cursor-not-allowed">
                            Guardar pagos
                        </button>
                    </div>
                </aside>
            </div>
        </div>
    );
}

export default Modal_Pago;