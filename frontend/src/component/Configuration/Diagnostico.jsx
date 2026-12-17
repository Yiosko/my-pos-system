import { useEffect, useState } from "react";
import { COP, msgError } from "../../utils/format";
import { haceDias, hoy, rangoUTC } from "../../utils/fechas";

const campo = "h-10 px-2 border-2 border-gray-900 dark:border-gray-100 bg-transparent";
const caja = "border-2 border-gray-900 dark:border-gray-100 p-4";

const Variacion = ({ a, b }) => {
    if (!b) return <span className="text-xs text-gray-500">sin con qué comparar</span>;
    const p = ((a - b) / b) * 100;
    return <span className={`text-xs font-bold ${p >= 0 ? 'text-green-600' : 'text-red-600'}`}>{p >= 0 ? '▲' : '▼'} {Math.abs(p).toFixed(0)} % vs. anterior</span>;
};

const Tarjeta = ({ titulo, valor, a, b }) => (
    <div className={`${caja} flex flex-col gap-1`}>
        <span className="text-sm font-semibold">{titulo}</span>
        <span className="text-2xl font-bold">{valor}</span>
        <Variacion a={a} b={b} />
    </div>
);

function Barras({ filas, formato = COP.format }) {
    const max = Math.max(1, ...filas.map(f => f.total));
    if (filas.length === 0) return <p className="text-sm text-gray-500">Sin datos.</p>;
    return (
        <div className="flex flex-col gap-1">
            {filas.map(f => (
                <div key={f.nombre} className="grid grid-cols-[9rem_1fr_6rem] items-center gap-2 text-sm">
                    <span className="truncate">{f.nombre}</span>
                    <div className="h-4 bg-gray-200 dark:bg-gray-700">
                        <div className="h-full bg-gray-900 dark:bg-gray-100" style={{ width: `${(f.total / max) * 100}%` }} />
                    </div>
                    <span className="text-right font-semibold">{formato(f.total)}</span>
                </div>
            ))}
        </div>
    );
}

function Diagnostico() {
    const [desde, setDesde] = useState(haceDias(30));
    const [hasta, setHasta] = useState(hoy());
    const [d, setD] = useState(null);

    useEffect(() => {
        if (!desde || !hasta || desde > hasta) return;
        window.api.getDiagnostico(rangoUTC(desde, hasta)).then(setD).catch((e) => alert(msgError(e)));
    }, [desde, hasta]);

    const rapido = (dias) => { setDesde(haceDias(dias)); setHasta(hoy()); };

    return (
        <section className="max-w-5xl flex flex-col gap-5">
            <h2 className="text-xl font-bold">Diagnóstico</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">Qué pasó con tus ventas y por qué, comparado con el periodo anterior de la misma duración.</p>

            <div className="flex flex-wrap items-end gap-3">
                <label className="text-sm font-semibold flex flex-col gap-1">Desde
                    <input type="date" value={desde} onChange={(e) => setDesde(e.target.value)} className={campo} />
                </label>
                <label className="text-sm font-semibold flex flex-col gap-1">Hasta
                    <input type="date" value={hasta} onChange={(e) => setHasta(e.target.value)} className={campo} />
                </label>
                {[7, 30, 90].map(n => <button key={n} onClick={() => rapido(n)} className="h-10 px-3 text-sm underline">Últimos {n} días</button>)}
            </div>

            {!d ? <p>Cargando…</p> : (
                <>
                    <div className="grid grid-cols-3 gap-3">
                        <Tarjeta titulo="Ventas totales" valor={COP.format(d.actual.total)} a={d.actual.total} b={d.anterior.total} />
                        <Tarjeta titulo="N.º de ventas" valor={d.actual.ventas} a={d.actual.ventas} b={d.anterior.ventas} />
                        <Tarjeta titulo="Ticket promedio" valor={COP.format(d.actual.ticket)} a={d.actual.ticket} b={d.anterior.ticket} />
                    </div>

                    <div className={caja}>
                        <h3 className="font-bold mb-2">Qué encontré</h3>
                        <ul className="list-disc pl-5 flex flex-col gap-1">
                            {d.hallazgos.map((h, i) => <li key={i}>{h}</li>)}
                        </ul>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div className={caja}><h3 className="font-bold mb-2">Productos que más vendieron</h3>
                            <Barras filas={d.topProductos.map(p => ({ nombre: p.nombre, total: p.ingreso }))} /></div>
                        <div className={caja}><h3 className="font-bold mb-2">Por categoría</h3><Barras filas={d.porCategoria} /></div>
                        <div className={caja}><h3 className="font-bold mb-2">Por forma de pago</h3><Barras filas={d.porPago} /></div>
                        <div className={caja}><h3 className="font-bold mb-2">Por día de la semana</h3><Barras filas={d.porDiaSemana} /></div>
                        <div className={caja}><h3 className="font-bold mb-2">Por hora</h3><Barras filas={d.porHora} /></div>
                        <div className={caja}><h3 className="font-bold mb-2">Por día</h3>
                            <Barras filas={d.porDia.map(x => ({ nombre: x.dia, total: x.total }))} /></div>
                    </div>
                </>
            )}
        </section>
    );
}
export default Diagnostico;