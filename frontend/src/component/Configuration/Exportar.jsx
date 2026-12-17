import { useState } from "react";
import { FileXls, Package } from "phosphor-react";
import { msgError } from "../../utils/format";
import { haceDias, hoy, rangoUTC } from "../../utils/fechas";

const campo = "h-10 px-2 border-2 border-gray-900 dark:border-gray-100 bg-transparent";
const atajo = "px-3 h-8 text-sm border border-gray-400 hover:bg-gray-200 dark:hover:bg-gray-800 cursor-pointer";
const boton = "flex-1 flex items-center justify-center gap-2 h-12 font-bold bg-gray-900 text-gray-100 dark:bg-gray-100 dark:text-gray-900 disabled:opacity-40 cursor-pointer";

const inicioMes = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`;
};

function Exportar() {
    const [desde, setDesde] = useState(haceDias(30));
    const [hasta, setHasta] = useState(hoy());
    const [ocupado, setOcupado] = useState(null);
    const [msg, setMsg] = useState('');

    const exportar = async (cual) => {
        if (ocupado) return;
        setOcupado(cual); setMsg('');
        try {
            const rango = rangoUTC(desde, hasta);
            const r = cual === 'ventas' ? await window.api.exportarVentas(rango) : await window.api.exportarInventario(rango);
            if (!r.cancelado) setMsg(`Guardado en: ${r.ruta}`);
        } catch (e) { alert(msgError(e)); }
        finally { setOcupado(null); }
    };

    const rangoOk = desde && hasta && desde <= hasta;

        return (
            <section className="max-w-xl flex flex-col gap-5">
                <h2 className="text-xl font-bold">Exportar a Excel</h2>

                <div className="flex flex-col gap-3 p-4 border border-gray-300 dark:border-gray-700">
                    <div className="flex flex-wrap items-end gap-3">
                        <label className="text-sm font-semibold flex flex-col gap-1">Desde
                            <input type="date" value={desde} onChange={(e) => setDesde(e.target.value)} className={campo} />
                        </label>
                        <label className="text-sm font-semibold flex flex-col gap-1">Hasta
                            <input type="date" value={hasta} onChange={(e) => setHasta(e.target.value)} className={campo} />
                        </label>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        <button type="button" className={atajo} onClick={() => { setDesde(hoy()); setHasta(hoy()); }}>Hoy</button>
                        <button type="button" className={atajo} onClick={() => { setDesde(haceDias(7)); setHasta(hoy()); }}>7 días</button>
                        <button type="button" className={atajo} onClick={() => { setDesde(haceDias(30)); setHasta(hoy()); }}>30 días</button>
                        <button type="button" className={atajo} onClick={() => { setDesde(inicioMes()); setHasta(hoy()); }}>Este mes</button>
                    </div>
                    {!rangoOk && <p className="text-xs text-red-600">La fecha inicial no puede ser mayor que la final.</p>}
                </div>

                <div className="flex gap-3">
                    <button
                        className={boton}
                        disabled={!rangoOk || !!ocupado}
                        onClick={() => exportar('ventas')}
                        title="Hojas: Ventas, Detalle por producto y Resumen por forma de pago y por día."
                    >
                        <FileXls size={22} />
                        {ocupado === 'ventas' ? 'Generando…' : 'Ventas'}
                    </button>
                    <button
                        className={boton}
                        disabled={!rangoOk || !!ocupado}
                        onClick={() => exportar('inventario')}
                        title="Inventario con el stock de hoy. El rango de fechas filtra el kardex, que empieza desde que se instaló la versión 1.4."
                    >
                        <Package size={22} />
                        {ocupado === 'inventario' ? 'Generando…' : 'Inventario y kardex'}
                    </button>
                </div>

                {msg && <p className="text-sm font-semibold text-green-600 break-all">{msg}</p>}
            </section>
        );
}
export default Exportar;