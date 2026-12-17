import { useState } from "react";
import { X } from "phosphor-react";
import { SISTEMAS_TALLA } from "../../../utils/tallas";
import { msgError } from "../../../utils/format";

const input = 'h-9 px-2 border-2 border-gray-900 dark:border-gray-100 bg-transparent font-normal focus:outline-0';
const COLS = 'grid grid-cols-[90px_1fr_80px_1.3fr_100px_32px] gap-2 items-center';

function EditorVariantes({ variantes, onChange }) {
    const [sistemaId, setSistemaId] = useState('letras');
    const [extras, setExtras] = useState([]);
    const [sel, setSel] = useState(new Set());
    const [otra, setOtra] = useState('');
    const [colores, setColores] = useState('');

    const sistema = SISTEMAS_TALLA.find(s => s.id === sistemaId);
    const opciones = [...sistema.tallas, ...extras];

    const cambiarSistema = (id) => { setSistemaId(id); setExtras([]); setSel(new Set()); };
    const alternar = (t) => setSel(prev => { const n = new Set(prev); n.has(t) ? n.delete(t) : n.add(t); return n; });

    const agregarOtra = () => {
        const t = otra.trim();
        if (!t) return;
        if (!opciones.includes(t)) setExtras(e => [...e, t]);
        setSel(prev => new Set(prev).add(t));
        setOtra('');
    };

    const generar = () => {
        const lista = colores.split(',').map(s => s.trim()).filter(Boolean);
        const cols = lista.length ? lista : [''];
        const nuevas = [];
        for (const t of opciones.filter(t => sel.has(t))) {
            for (const c of cols) {
                const existe = [...variantes, ...nuevas].some(v => v.talla === t && (v.color ?? '') === c);
                if (!existe) nuevas.push({ talla: t, color: c, stock: '', codigo_barra: '', precio_venta: '' });
            }
        }
        onChange([...variantes, ...nuevas]);
        setSel(new Set());
    };

    const generarFila = async (i) => {
        try {
            const c = await window.api.generarCodigo();
            onChange(variantes.map((v, j) => j === i ? { ...v, codigo_barra: c } : v));
        } catch (e) { alert(msgError(e)); }
    };

    const generarFaltantes = async () => {
        try {
            const nuevas = [];
            for (const v of variantes) nuevas.push(v.codigo_barra ? v : { ...v, codigo_barra: await window.api.generarCodigo() });
            onChange(nuevas);
        } catch (e) { alert(msgError(e)); }
    };

    const cambiar = (i, k) => (e) => onChange(variantes.map((v, j) => j === i ? { ...v, [k]: e.target.value } : v));
    const quitar = (i) => onChange(variantes.filter((_, j) => j !== i));

    return (
        <div className="flex flex-col gap-4 p-3 border-2 border-gray-300 dark:border-gray-700">

            {/* generador */}
            <div className="flex flex-col gap-2">
                <div className="flex gap-3 flex-wrap items-end">
                    <label className="flex flex-col gap-1 text-sm font-semibold">
                        Sistema de tallas
                        <select className={input} value={sistemaId} onChange={(e) => cambiarSistema(e.target.value)}>
                            {SISTEMAS_TALLA.map(s => <option key={s.id} value={s.id}>{s.nombre}</option>)}
                        </select>
                    </label>
                    <label className="flex flex-col gap-1 text-sm font-semibold flex-1 min-w-48">
                        Colores (opcional, separados por coma)
                        <input className={input} value={colores} onChange={(e) => setColores(e.target.value)} placeholder="Negro, Azul, Rojo" />
                    </label>
                </div>

                <div className="flex flex-wrap gap-2">
                    {opciones.map(t => (
                        <button key={t} type="button" onClick={() => alternar(t)}
                            className={`px-3 h-9 border-2 font-semibold transition
                                ${sel.has(t) ? 'bg-gray-900 text-gray-100 dark:bg-gray-100 dark:text-gray-900 border-gray-900 dark:border-gray-100'
                                             : 'border-gray-400 hover:border-gray-900 dark:hover:border-gray-100'}`}>
                            {t}
                        </button>
                    ))}
                    <input className={`${input} w-28`} value={otra} onChange={(e) => setOtra(e.target.value)} placeholder="Otra talla"
                           onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); agregarOtra(); } }} />
                </div>

                <button type="button" onClick={generar} disabled={sel.size === 0}
                    className="self-start px-4 h-9 font-bold bg-gray-900 text-gray-100 dark:bg-gray-100 dark:text-gray-900 disabled:opacity-40">
                    Agregar {sel.size || ''} talla{sel.size === 1 ? '' : 's'} a la lista
                </button>

                <button type="button" onClick={generarFaltantes} className="self-start text-sm underline">
                    Generar códigos
                </button>
            </div>

            {/* tabla */}
            {variantes.length === 0 ? (
                <p className="text-sm text-gray-500 dark:text-gray-400">Elige las tallas arriba y pulsa "Agregar". Luego escribe el stock de cada una.</p>
            ) : (
                <div className="flex flex-col gap-1.5">
                    <div className={`${COLS} text-xs font-semibold uppercase text-gray-500 dark:text-gray-400`}>
                        <span>Talla</span><span>Color</span><span>Stock</span><span>Código de barras</span><span>Precio</span><span />
                    </div>
                    {variantes.map((v, i) => (
                        <div key={v.id ?? `${v.talla}-${v.color}-${i}`} className={COLS}>
                            <span className="font-bold">{v.talla}</span>
                            <input className={input} value={v.color ?? ''} onChange={cambiar(i, 'color')} />
                            <input className={input} type="number" min="0" step="1" value={v.stock ?? ''} onChange={cambiar(i, 'stock')} />
                            <div className="flex gap-1">
                                <input className={`${input} flex-1 min-w-0`} value={v.codigo_barra ?? ''} onChange={cambiar(i, 'codigo_barra')}
                                    onKeyDown={(e) => { if (e.key === 'Enter') e.preventDefault(); }} />
                                <button type="button" onClick={() => generarFila(i)} title="Generar código" className="px-2 h-9 border-2 border-gray-900 dark:border-gray-100">↻</button>
                            </div>
                            <input className={input} type="number" min="0" step="any" value={v.precio_venta ?? ''} onChange={cambiar(i, 'precio_venta')} placeholder="= base" />
                            <button type="button" onClick={() => quitar(i)} title="Quitar esta talla"><X size={18} /></button>
                        </div>
                    ))}
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                        Si dejas el precio vacío se usa el precio de venta del producto. Quitar una talla la elimina junto con su stock.
                    </p>
                </div>
            )}
        </div>
    );
}
export default EditorVariantes;