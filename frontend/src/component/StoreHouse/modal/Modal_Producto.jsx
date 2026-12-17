import { X } from "phosphor-react";
import { useState, useEffect } from "react";

import { useNegocio } from "../../../hooks/useNegocio";
import { msgError } from "../../../utils/format";
import { UNIDADES, permiteDecimales } from "../../../utils/unidades";

import Modal_Etiquetas from "./Modal_Etiquetas";
import EditorVariantes from "./EditorVariantes";


const VACIO = { nombre:'', descripcion:'', precio_compra:'', precio_venta:'', stock:'',
                unidad_medida: 'UND', codigo_barra:'', categoria:'', imagen:'' };

const Campo = ({ label, children, className = '' }) => {
    return (
        <label className={`flex flex-col gap-1 text-sm font-semibold ${ className }`}>
            { label }{ children }
        </label>
    )
}

const input = 'h-10 px-2 border-2 border-gray-900 dark:border-gray-100 bg-transparent font-normal focus:outline-0';

function Modal_Producto ({producto, onGuardar, onCerrar}) {
    const editado = !!producto;
    const [f, setF] = useState(producto ? { ...VACIO, ...producto } : VACIO);
    const [guardando, setGuardando] = useState(false);
    const [etiquetas, setEtiquetas] = useState(false);

    const [cats, setCats] = useState([]);
    useEffect(() => { window.api.getCategorias().then(setCats); }, []);

    const { vendePorPeso, usaVariantes } = useNegocio();

    const mostrarVar = usaVariantes || !!producto?.tiene_variantes;
    const [tieneVar, setTieneVar] = useState(!!producto?.tiene_variantes);
    const [variantes, setVariantes] = useState([]);

    const generar = async () => {
        if (f.codigo_barra && !confirm('Este producto ya tiene código. ¿Reemplazarlo?')) return;
        try {
            const c = await window.api.generarCodigo();
            setF(prev => ({ ...prev, codigo_barra: c }));
        } catch (e) { alert(msgError(e)); }
    };

    useEffect(() => {
        if (producto?.tiene_variantes) window.api.getVariantes(producto.id).then(setVariantes);
    }, [producto]);

    const actual = String(f.unidad_medida ?? '').trim().toUpperCase() || 'UND';
    const decimales = permiteDecimales(actual);
    const opciones = UNIDADES.filter(u => vendePorPeso || u.id === 'UND' || u.id === actual);
    if (!opciones.some(u => u.id === actual)) opciones.push({ id: actual, nombre: actual });
    

    const set = (k) => (e) => setF(prev => ({ ...prev, [k]: e.target.value }));

    const guardarImag = (e) => {
        const file = e.target.files[0];
        if(!file) return;
        if(file.size > 500 * 1024) return alert('imagen debe pesar 500 KB');
        const r = new FileReader();

        r.onload = () => setF(prev => ({...prev, imagen: r.result}));
        r.readAsDataURL(file);
    }

    const guardarProd = async () => {
        if(guardando) return;

        try {
            if (mostrarVar && tieneVar && variantes.length === 0)
                return alert('Agrega al menos una talla o desactiva las variantes.');

            setGuardando(true);

            const datos = mostrarVar ? { ...f, variantes: tieneVar ? variantes : [] } : f;
            const res = editado
                ? await window.api.updateProduct(producto.id, datos)
                : await window.api.createProduct(datos);
            onGuardar(res);
            onCerrar();
        } catch(e) {
            alert(e.message.replace(/^Error invoking remote method '.*?': (Error: )?/, ''));
        } finally {
            setGuardando(false);
        }
    }

    const eliminarProd = async () => {
        if(!confirm(`¿Eliminar "${producto.nombre}"?`)) return;
        try {

            await window.api.deleteProduct(producto.id);
            onGuardar(null);
            onCerrar();

        } catch (e) { alert(msgError(e)); }
    }

    return(
        <div data-modal className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
            <div onClick={(e) => e.stopPropagation()}
                className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto grid grid-cols-12 border-4 border-gray-900 dark:border-gray-100 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 animate-modal-in">
                    
                    <div className="col-span-12 flex flex-row w-full items-center justify-center h-12 px-4 bg-gray-900 text-gray-100 dark:bg-gray-100 dark:text-gray-900">
                        <h2 className="font-bold text-lg">{editado ? 'Editar Producto' : 'Crear Producto'}</h2>

                        <button className="ml-auto" onClick={onCerrar}><X size={22} weight="bold" /></button>
                    </div>

                    <div className="grid col-span-12 grid-cols-12 gap-4 p-4">
                    {/* imagen */}
                        <div className="col-span-3 flex flex-col gap-2">
                            <div className="aspect-square border-2 border-gray-900 dark:border-gray-100 overflow-hidden flex items-center justify-center">
                                {f.imagen ? <img src={f.imagen} className="w-full h-full object-cover" /> : <span className="text-sm">Sin imagen</span>}
                            </div>
                            <input type="file" accept="image/*" onChange={guardarImag} className="text-xs" />
                            {f.imagen && <button onClick={() => setF(p => ({ ...p, imagen: '' }))} className="text-xs underline text-left">Quitar imagen</button>}
                        </div>

                        <div className="col-span-9 grid grid-cols-2 gap-3">
                            <Campo label="Nombre *" className="col-span-2"><input className={input} value={f.nombre} onChange={set('nombre')} /></Campo>
                            <Campo label={decimales ? `Precio de venta por ${actual.toLowerCase()} *` : 'Precio de venta *'}><input className={input} type="number" min="0" step="any" value={f.precio_venta} onChange={set('precio_venta')} /></Campo>
                            <Campo label="Precio de compra"><input className={input} type="number" min="0" step="any" value={f.precio_compra} onChange={set('precio_compra')} /></Campo>
                            {tieneVar
                                ? <Campo label="Stock total"><span className="h-10 flex items-center font-bold">{variantes.reduce((a, v) => a + (Number(v.stock) || 0), 0)}</span></Campo>
                                : <Campo label={decimales ? `Stock (${actual.toLowerCase()})` : 'Stock'}>
                                        <input className={input} type="number" min="0" step={decimales ? '0.001' : '1'} value={f.stock} onChange={set('stock')} />
                                    </Campo>
                            }
                            {(vendePorPeso || actual !== 'UND') && (
                                <Campo label="Unidad de medida">
                                    <select className={input} value={actual} onChange={set('unidad_medida')}>
                                        {opciones.map(u => <option key={u.id} value={u.id}>{u.nombre}</option>)}
                                    </select>
                                </Campo>
                            )}
                            <Campo label="Código de barras">
                                <div className="flex gap-2">
                                    <input className={`${input} flex-1 min-w-0`} value={f.codigo_barra} onChange={set('codigo_barra')}
                                        onKeyDown={(e) => { if (e.key === 'Enter') e.preventDefault(); }} />
                                    <button type="button" onClick={generar}
                                            className="px-3 h-10 font-bold border-2 border-gray-900 dark:border-gray-100 hover:bg-gray-200 dark:hover:bg-gray-700">
                                        Generar
                                    </button>
                                </div>
                            </Campo>
                            <Campo label="Categoría">
                                <select className={input} value={f.categoria ?? ''} onChange={set('categoria')}>
                                    <option value="">Sin categoría</option>
                                    {f.categoria && !cats.some(c => c.nombre.toLowerCase() === f.categoria.toLowerCase()) &&
                                        <option value={f.categoria}>{f.categoria}</option>}
                                    {cats.map(c => <option key={c.id} value={c.nombre}>{c.nombre}</option>)}
                                </select>
                            </Campo>
                            <Campo label="Descripción" className="col-span-2"><textarea className={`${input} h-20 py-1`} value={f.descripcion} onChange={set('descripcion')} /></Campo>
                        </div>

                        {mostrarVar && (
                            <div className="col-span-12 px-4 pb-4 flex flex-col gap-3">
                                <label className="flex items-center gap-2 font-semibold">
                                    <input type="checkbox" checked={tieneVar} onChange={(e) => setTieneVar(e.target.checked)} />
                                    Este producto tiene tallas / variantes
                                </label>
                                {tieneVar && <EditorVariantes variantes={variantes} onChange={setVariantes} />}
                            </div>
                        )}
                    </div>

                    <div className="col-span-12 flex gap-3 p-4 border-t-2 border-gray-900 dark:border-gray-100">
                        {editado && <button onClick={eliminarProd} className="px-4 h-11 font-bold border-2 border-red-600 text-red-600 hover:bg-red-600 hover:text-white transition">Eliminar</button>}
                        {(f.codigo_barra || variantes.some(v => v.codigo_barra)) && (
                            <button onClick={() => setEtiquetas(true)} className="px-4 h-11 font-bold border-2 border-gray-900 dark:border-gray-100">
                                Etiquetas
                            </button>
                        )}
                        <button onClick={onCerrar} className="ml-auto px-6 h-11 font-bold border-2 border-gray-900 dark:border-gray-100">Cancelar</button>
                        <button onClick={guardarProd} disabled={guardando} className="px-6 h-11 font-bold bg-gray-900 text-gray-100 dark:bg-gray-100 dark:text-gray-900 disabled:opacity-50">
                            {editado ? 'Guardar cambios' : 'Crear'}
                        </button>
                    </div>
            </div>

            {etiquetas && <Modal_Etiquetas producto={f} variantes={tieneVar ? variantes : []} onCerrar={() => setEtiquetas(false)} />}

        </div>
    )
}

export default Modal_Producto;