import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "phosphor-react";
import Codigo from "../../Codigo";
import { useConfig } from "../../../hooks/useConfigEmpresa";
import { etiquetaVariante } from "../../../utils/tallas";

const COP = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 });

const TAMANOS = [
    { id: '50x30', w: 50, h: 30 },
    { id: '40x25', w: 40, h: 25 },
    { id: '60x40', w: 60, h: 40 },
    { id: '100x50', w: 100, h: 50 },
];

function Etiqueta({ w, h, logo, nombre, detalle, precio, codigo, opc, ultimo }) {
    return (
        <div style={{
            width: `${w}mm`, height: `${h}mm`, boxSizing: 'border-box', padding: '1.5mm', overflow: 'hidden',
            display: 'flex', flexDirection: 'column', justifyContent: 'flex-start',
            background: '#fff', color: '#000', fontFamily: 'Arial, sans-serif',
            breakAfter: ultimo ? 'auto' : 'page',
        }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1.5mm', minHeight: 0 }}>
                {opc.logo && logo && <img src={logo} alt="" style={{ height: `${h * 0.2}mm`, width: 'auto' }} />}
                <div style={{ minWidth: 0, lineHeight: 1.1 }}>
                    <div style={{ fontSize: '8pt', fontWeight: 700, overflow: 'hidden', display: '-webkit-box',
                                  WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>{nombre}</div>
                    {opc.talla && detalle && <div style={{ fontSize: '7pt' }}>{detalle}</div>}
                </div>
            </div>
            <div style={{ flex: 1, minHeight: 0, margin: '1mm 2mm 0.5mm' }}>
                <Codigo valor={codigo} />
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                <span style={{ fontSize: '7pt', letterSpacing: '0.12em' }}>{codigo}</span>
                {opc.precio && <span style={{ fontSize: '10pt', fontWeight: 700 }}>{COP.format(precio)}</span>}
            </div>
        </div>
    );
}

function Modal_Etiquetas({ producto, variantes, onCerrar }) {
    const c = useConfig();
    const [tam, setTam] = useState('50x30');
    const [opc, setOpc] = useState({ logo: true, talla: true, precio: true });
    const [copias, setCopias] = useState({});

    const { w, h } = TAMANOS.find(t => t.id === tam);

    const filas = useMemo(() => {
        if (variantes.length) {
            return variantes.filter(v => v.codigo_barra).map((v, i) => ({
                key: v.id ?? `n${i}`, codigo: v.codigo_barra, detalle: etiquetaVariante(v),
                precio: Number(v.precio_venta) || Number(producto.precio_venta) || 0,
                porDefecto: Math.max(1, Math.trunc(Number(v.stock)) || 1),
            }));
        }
        return producto.codigo_barra
            ? [{ key: 'p', codigo: producto.codigo_barra, detalle: '', precio: Number(producto.precio_venta) || 0, porDefecto: 1 }]
            : [];
    }, [producto, variantes]);

    const sinCodigo = variantes.filter(v => !v.codigo_barra);
    const cuantas = (f) => Math.max(0, Math.min(500, Number(copias[f.key] ?? f.porDefecto) || 0));

    const lista = filas.flatMap(f => Array.from({ length: cuantas(f) }, () => f));

    // al cerrar, nunca debe quedar la app oculta
    useEffect(() => () => document.body.classList.remove('imp-etiquetas'), []);

    const imprimir = () => {
        if (lista.length === 0) return;
        document.body.classList.add('imp-etiquetas');
        const quitar = () => {
            document.body.classList.remove('imp-etiquetas');
            window.removeEventListener('afterprint', quitar);
        };
        window.addEventListener('afterprint', quitar);
        window.print();
    };

    const primera = lista[0] ?? filas[0];

    return (
        <div data-modal className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60">
            <div className="w-full max-w-2xl max-h-[90vh] flex flex-col border-4 border-gray-900 dark:border-gray-100 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100">
                <div className="flex items-center h-12 px-4 bg-gray-900 text-gray-100 dark:bg-gray-100 dark:text-gray-900">
                    <h2 className="font-bold">Imprimir etiquetas</h2>
                    <button className="ml-auto" onClick={onCerrar}><X size={22} weight="bold" /></button>
                </div>

                <div className="p-4 overflow-y-auto flex flex-col gap-4">
                    <div className="flex flex-wrap gap-4 items-end">
                        <label className="flex flex-col gap-1 text-sm font-semibold">
                            Tamaño (mm)
                            <select className="h-10 px-2 border-2 border-gray-900 dark:border-gray-100 bg-transparent" value={tam} onChange={(e) => setTam(e.target.value)}>
                                {TAMANOS.map(t => <option key={t.id} value={t.id} className="text-black">{t.w} × {t.h}</option>)}
                            </select>
                        </label>
                        {[['logo', 'Logo'], ['talla', 'Talla / color'], ['precio', 'Precio']].map(([k, l]) => (
                            <label key={k} className="flex items-center gap-2 h-10 font-semibold">
                                <input type="checkbox" checked={opc[k]} onChange={(e) => setOpc(o => ({ ...o, [k]: e.target.checked }))} /> {l}
                            </label>
                        ))}
                    </div>

                    {filas.length === 0 && (
                        <p className="text-sm text-red-600">Aún no hay códigos de barras. Usa el botón "Generar" y vuelve a abrir esta ventana.</p>
                    )}
                    {sinCodigo.length > 0 && (
                        <p className="text-sm text-amber-600">{sinCodigo.length} talla(s) sin código no se imprimirán.</p>
                    )}

                    <div className="flex flex-col gap-1">
                        {filas.map(f => (
                            <div key={f.key} className="flex items-center gap-3 text-sm">
                                <span className="flex-1 truncate">{producto.nombre} {f.detalle && `· ${f.detalle}`}</span>
                                <span className="font-mono text-xs">{f.codigo}</span>
                                <input type="number" min="0" max="500" value={copias[f.key] ?? f.porDefecto}
                                       onChange={(e) => setCopias(p => ({ ...p, [f.key]: e.target.value }))}
                                       className="w-20 h-9 px-2 border-2 border-gray-900 dark:border-gray-100 bg-transparent" />
                                <span className="text-xs">copias</span>
                            </div>
                        ))}
                    </div>

                    {primera && (
                        <div>
                            <p className="text-sm font-semibold mb-1">Vista previa</p>
                            <div style={{ zoom: 2, width: 'fit-content' }} className="border border-gray-400">
                                <Etiqueta w={w} h={h} logo={c?.negocio_logo} nombre={producto.nombre} detalle={primera.detalle}
                                          precio={primera.precio} codigo={primera.codigo} opc={opc} ultimo />
                            </div>
                        </div>
                    )}
                </div>

                <div className="flex gap-3 p-4 border-t-2 border-gray-900 dark:border-gray-100">
                    <button onClick={onCerrar} className="ml-auto px-6 h-11 font-bold border-2 border-gray-900 dark:border-gray-100">Cerrar</button>
                    <button onClick={imprimir} disabled={lista.length === 0}
                            className="px-6 h-11 font-bold bg-green-600 text-white disabled:opacity-40">
                        Imprimir {lista.length} etiqueta{lista.length === 1 ? '' : 's'}
                    </button>
                </div>
            </div>

            {/* hoja que sale por la impresora: fuera de #root para que el resto de la app no cuente */}
            {createPortal(
                <div id="etiquetas">
                    <style>{`@page { size: ${w}mm ${h}mm; margin: 0 }`}</style>
                    {lista.map((f, i) => (
                        <Etiqueta key={i} w={w} h={h} logo={c?.negocio_logo} nombre={producto.nombre} detalle={f.detalle}
                                  precio={f.precio} codigo={f.codigo} opc={opc} ultimo={i === lista.length - 1} />
                    ))}
                </div>,
                document.body
            )}
        </div>
    );
}
export default Modal_Etiquetas;