import { useEffect, useState } from "react";
import { CaretLeft } from "phosphor-react";
import { COP, fechaHora, aUTC } from "../../utils/format";
import Arqueo from "./modal/Arqueo";

const caja = "border-3 border-gray-800 dark:border-gray-100 text-gray-900 dark:text-gray-100";
const campo = "h-10 px-2 border-2 border-gray-900 dark:border-gray-100 bg-transparent";

function GetShift({ volver }) {
    const [desde, setDesde] = useState('');
    const [hasta, setHasta] = useState('');
    const [pagina, setPagina] = useState(1);
    const [datos, setDatos] = useState({ filas: [], total: 0, paginas: 1 });
    const [arqueo, setArqueo] = useState(null);

    useEffect(() => { setPagina(1); }, [desde, hasta]);

    useEffect(() => {
        window.api.getTurnoAll({ desde: aUTC(desde), hasta: aUTC(hasta), pagina, porPagina: 10 }).then(setDatos);
    }, [desde, hasta, pagina]);

    const abrir = async (id) => setArqueo(await window.api.getTurnoById(id));

    return (
        <div className="flex justify-center items-start gap-4 p-4">
            <div className="grid grid-cols-[repeat(10,100px)] grid-rows-[repeat(5,84px)] gap-3">

                {/* filtros */}
                <div className={`flex flex-col gap-3 p-3 col-span-3 row-span-5 ${caja}`}>
                    <button onClick={volver} className="flex items-center gap-1 text-sm font-semibold hover:underline">
                        <CaretLeft size={16} /> Volver a caja
                    </button>
                    <label className="text-sm font-semibold flex flex-col gap-1">Desde
                        <input type="datetime-local" value={desde} onChange={(e) => setDesde(e.target.value)} className={campo} />
                    </label>
                    <label className="text-sm font-semibold flex flex-col gap-1">Hasta
                        <input type="datetime-local" value={hasta} onChange={(e) => setHasta(e.target.value)} className={campo} />
                    </label>
                    <button onClick={() => { setDesde(''); setHasta(''); }} className="text-sm underline text-left">Limpiar filtros</button>
                    <p className="mt-auto text-sm">{datos.total} turnos</p>
                </div>

                {/* lista */}
                <div className={`flex flex-col overflow-hidden col-span-7 row-span-5 ${caja}`}>
                    <div className="shrink-0 grid grid-cols-5 h-12 items-center px-3 font-bold bg-gray-900 text-gray-100 dark:bg-gray-100 dark:text-gray-900 text-sm">
                        <span className="col-span-2">Apertura</span><span>Ventas</span><span className="text-right">Total</span><span className="text-right">Diferencia</span>
                    </div>

                    <div className="flex-1 min-h-0 overflow-y-auto">
                        {datos.filas.length === 0
                            ? <p className="p-6 text-center text-gray-500">No hay turnos en este rango</p>
                            : datos.filas.map(t => (
                                <button key={t.id} onClick={() => abrir(t.id)}
                                    className="w-full grid grid-cols-5 px-3 py-3 text-left border-b border-gray-300 dark:border-gray-700 hover:bg-gray-200 dark:hover:bg-gray-700 transition text-sm">
                                    <span className="col-span-2">{fechaHora(t.abierto_at)}</span>
                                    <span>{t.ventas}</span>
                                    <span className="text-right font-semibold">{COP.format(t.total_ventas)}</span>
                                    <span className={`text-right font-bold ${t.cerrado_at ? (t.diferencia === 0 ? 'text-green-600' : 'text-red-600') : 'text-amber-500'}`}>
                                        {t.cerrado_at ? COP.format(t.diferencia) : 'Abierto'}
                                    </span>
                                </button>
                            ))}
                    </div>

                    <div className="shrink-0 flex items-center justify-between h-12 px-3 border-t-2 border-gray-900 dark:border-gray-100 text-sm">
                        <button onClick={() => setPagina(p => p - 1)} disabled={pagina <= 1} className="px-3 h-8 font-bold border-2 border-gray-900 dark:border-gray-100 disabled:opacity-40">Anterior</button>
                        <span>Página {pagina} de {datos.paginas}</span>
                        <button onClick={() => setPagina(p => p + 1)} disabled={pagina >= datos.paginas} className="px-3 h-8 font-bold border-2 border-gray-900 dark:border-gray-100 disabled:opacity-40">Siguiente</button>
                    </div>
                </div>
            </div>

            {arqueo && <Arqueo turno={arqueo} onCerrar={() => setArqueo(null)} />}
        </div>
    );
}
export default GetShift;