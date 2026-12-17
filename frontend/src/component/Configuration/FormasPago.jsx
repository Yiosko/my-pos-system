import { useEffect, useState } from "react";
import { msgError } from "../../utils/format";

const input = "h-10 px-2 border-2 border-gray-900 dark:border-gray-100 bg-transparent font-normal focus:outline-0";
const boton = "px-4 h-10 font-bold border-2 border-gray-900 dark:border-gray-100 hover:bg-gray-200 dark:hover:bg-gray-700 transition";

function FormasPago() {
    const [lista, setLista] = useState(null);
    const [nuevo, setNuevo] = useState('');
    const [editando, setEditando] = useState(null);

    const cargar = () => window.api.getPaymentsAdmin().then(setLista);
    useEffect(() => { cargar(); }, []);

    const accion = async (fn) => {
        try { await fn(); await cargar(); } catch (e) { alert(msgError(e)); }
    };

    const crear = () => nuevo.trim() && accion(async () => {
        await window.api.createPayment({ nombre: nuevo });
        setNuevo('');
    });

    const guardar = () => accion(async () => {
        await window.api.updatePayment(editando.id, { nombre: editando.nombre });
        setEditando(null);
    });

    const alternar = (f) => accion(() => window.api.updatePayment(f.id, { activo: !f.activo }));

    const eliminar = (f) => {
        const aviso = f.usos
            ? `"${f.nombre}" ya tiene ventas. No se borrará: quedará desactivada para conservar el historial. ¿Continuar?`
            : `¿Eliminar "${f.nombre}"?`;
        if (confirm(aviso)) accion(() => window.api.deletePayment(f.id));
    };

    if (!lista) return <p>Cargando…</p>;

    return (
        <section className="max-w-xl flex flex-col gap-5">
            <h2 className="text-xl font-bold">Formas de pago</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">
                Efectivo, Tarjeta y Transferencia son básicas y no se pueden modificar. Las demás (Nequi, Daviplata, etc.)
                se tratan como pago electrónico: no generan cambio.
            </p>

            <div className="flex gap-2">
                <input className={`${input} flex-1`} placeholder="Nueva forma de pago" value={nuevo} maxLength={40}
                       onChange={(e) => setNuevo(e.target.value)}
                       onKeyDown={(e) => e.key === 'Enter' && crear()} />
                <button onClick={crear} disabled={!nuevo.trim()} className={`${boton} disabled:opacity-40`}>Agregar</button>
            </div>

            <div className="flex flex-col">
                {lista.map(f => (
                    <div key={f.id} className={`flex items-center gap-3 py-2 border-b border-gray-300 dark:border-gray-700 ${f.activo ? '' : 'opacity-50'}`}>
                        {editando?.id === f.id ? (
                            <>
                                <input className={`${input} flex-1`} autoFocus value={editando.nombre} maxLength={40}
                                       onChange={(e) => setEditando({ ...editando, nombre: e.target.value })}
                                       onKeyDown={(e) => { if (e.key === 'Enter') guardar(); if (e.key === 'Escape') setEditando(null); }} />
                                <button onClick={guardar} className={boton}>Guardar</button>
                                <button onClick={() => setEditando(null)} className="text-sm underline">Cancelar</button>
                            </>
                        ) : (
                            <>
                                <span className="flex-1 font-semibold">
                                    {f.nombre}
                                    {!f.activo && <span className="ml-2 text-xs font-normal">(desactivada)</span>}
                                </span>

                                {f.sistema ? (
                                    <span className="text-xs font-semibold px-2 py-0.5 border border-gray-500">Básica</span>
                                ) : (
                                    <>
                                        <button onClick={() => alternar(f)} className="text-sm underline">{f.activo ? 'Desactivar' : 'Activar'}</button>
                                        <button onClick={() => setEditando({ id: f.id, nombre: f.nombre })} className="text-sm underline">Renombrar</button>
                                        <button onClick={() => eliminar(f)} className="text-sm underline text-red-600">Eliminar</button>
                                    </>
                                )}
                            </>
                        )}
                    </div>
                ))}
            </div>
        </section>
    );
}
export default FormasPago;