import { useState } from "react";
import { msgError } from "../../utils/format";
import { haceDias, hoy, rangoUTC } from "../../utils/fechas";

const campo = "h-10 px-2 border-2 border-gray-900 dark:border-gray-100 bg-transparent";
const boton = "px-5 h-11 font-bold bg-gray-900 text-gray-100 dark:bg-gray-100 dark:text-gray-900 disabled:opacity-40";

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

            <div className="flex gap-3">
                <label className="text-sm font-semibold flex flex-col gap-1">Desde
                    <input type="date" value={desde} onChange={(e) => setDesde(e.target.value)} className={campo} />
                </label>
                <label className="text-sm font-semibold flex flex-col gap-1">Hasta
                    <input type="date" value={hasta} onChange={(e) => setHasta(e.target.value)} className={campo} />
                </label>
            </div>

            <div className="flex flex-col gap-1">
                <button className={boton} disabled={!rangoOk || !!ocupado} onClick={() => exportar('ventas')}>
                    {ocupado === 'ventas' ? 'Generando…' : 'Descargar reporte de ventas'}
                </button>
                <p className="text-xs text-gray-500 dark:text-gray-400">Hojas: Ventas, Detalle por producto y Resumen por forma de pago y por día.</p>
            </div>

            <div className="flex flex-col gap-1">
                <button className={boton} disabled={!rangoOk || !!ocupado} onClick={() => exportar('inventario')}>
                    {ocupado === 'inventario' ? 'Generando…' : 'Descargar inventario y kardex'}
                </button>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                    El inventario muestra el stock de hoy; el rango de fechas filtra el kardex. El kardex empieza desde que
                    se instaló esta versión.
                </p>
            </div>

            {msg && <p className="text-sm font-semibold text-green-600 break-all">{msg}</p>}
        </section>
    );
}
export default Exportar;