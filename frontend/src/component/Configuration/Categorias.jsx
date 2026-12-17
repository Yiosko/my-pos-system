import { useEffect, useState } from "react";
import { msgError } from "../../utils/format";

const input = "h-10 px-2 border-2 border-gray-900 dark:border-gray-100 bg-transparent font-normal focus:outline-0";
const boton = "px-4 h-10 font-bold border-2 border-gray-900 dark:border-gray-100 hover:bg-gray-200 dark:hover:bg-gray-700 transition";

function Categorias() {
    const [lista, setLista] = useState(null);
    const [nuevo, setNuevo] = useState('');
    const [editando, setEditando] = useState(null);      // { id, nombre }

    const cargar = () => window.api.getCategorias().then(setLista);
    useEffect(() => { cargar(); }, []);

    const accion = async (fn) => {
        try { await fn(); await cargar(); } catch (e) { alert(msgError(e)); }
    };

    const crear = () => nuevo.trim() && accion(async () => {
        await window.api.crearCategoria(nuevo);
        setNuevo('');
    });

    const guardar = () => accion(async () => {
        await window.api.renombrarCategoria(editando.id, editando.nombre);
        setEditando(null);
    });

    const eliminar = (c) => {
        const aviso = c.productos
            ? `"${c.nombre}" tiene ${c.productos} producto(s). Quedarán sin categoría. ¿Eliminar?`
            : `¿Eliminar "${c.nombre}"?`;
        if (confirm(aviso)) accion(() => window.api.eliminarCategoria(c.id));
    };

    if (!lista) return <p>Cargando…</p>;

    return (
        <section className="max-w-xl flex flex-col gap-5">
            <h2 className="text-xl font-bold">Categorías</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">
                Sirven para ordenar tus productos. Se eligen al crear o editar un producto.
            </p>

            <div className="flex gap-2">
                <input className={`${input} flex-1`} placeholder="Nueva categoría" value={nuevo} maxLength={60}
                       onChange={(e) => setNuevo(e.target.value)}
                       onKeyDown={(e) => e.key === 'Enter' && crear()} />
                <button onClick={crear} disabled={!nuevo.trim()} className={`${boton} disabled:opacity-40`}>Agregar</button>
            </div>

            {lista.length === 0 ? (
                <p className="text-gray-500 dark:text-gray-400">Aún no tienes categorías.</p>
            ) : (
                <div className="flex flex-col">
                    {lista.map(c => (
                        <div key={c.id} className="flex items-center gap-3 py-2 border-b border-gray-300 dark:border-gray-700">
                            {editando?.id === c.id ? (
                                <>
                                    <input className={`${input} flex-1`} autoFocus value={editando.nombre} maxLength={60}
                                           onChange={(e) => setEditando({ ...editando, nombre: e.target.value })}
                                           onKeyDown={(e) => { if (e.key === 'Enter') guardar(); if (e.key === 'Escape') setEditando(null); }} />
                                    <button onClick={guardar} className={boton}>Guardar</button>
                                    <button onClick={() => setEditando(null)} className="text-sm underline">Cancelar</button>
                                </>
                            ) : (
                                <>
                                    <span className="flex-1 font-semibold">{c.nombre}</span>
                                    <span className="text-sm text-gray-500 dark:text-gray-400">{c.productos} producto{c.productos === 1 ? '' : 's'}</span>
                                    <button onClick={() => setEditando({ id: c.id, nombre: c.nombre })} className="text-sm underline">Renombrar</button>
                                    <button onClick={() => eliminar(c)} className="text-sm underline text-red-600">Eliminar</button>
                                </>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </section>
    );
}
export default Categorias;