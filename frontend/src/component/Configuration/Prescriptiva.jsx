import { useEffect, useState } from "react";
import { msgError } from "../../utils/format";

const COLOR = {
    alta: 'bg-red-600 text-white',
    media: 'bg-amber-500 text-black',
    baja: 'bg-gray-400 text-black',
};

function Prescriptiva() {
    const [d, setD] = useState(null);
    useEffect(() => { window.api.getPrescriptiva().then(setD).catch((e) => alert(msgError(e))); }, []);

    if (!d) return <p>Cargando…</p>;

    return (
        <section className="max-w-4xl flex flex-col gap-4">
            <h2 className="text-xl font-bold">Prescriptiva</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">
                Qué hacer según lo que vendiste en los últimos 30 días. Son reglas sencillas sobre tus ventas y tu stock,
                no una predicción: úsalas como guía.
            </p>

            <div className="flex gap-3 text-sm font-semibold">
                <span className={`px-3 py-1 ${COLOR.alta}`}>{d.resumen.alta} urgentes</span>
                <span className={`px-3 py-1 ${COLOR.media}`}>{d.resumen.media} importantes</span>
                <span className={`px-3 py-1 ${COLOR.baja}`}>{d.resumen.baja} a revisar</span>
            </div>

            {d.recomendaciones.length === 0 ? (
                <p className="text-gray-500 dark:text-gray-400">Todo en orden: no hay nada que atender por ahora.</p>
            ) : (
                <div className="flex flex-col">
                    {d.recomendaciones.map((r, i) => (
                        <div key={i} className="grid grid-cols-[6rem_1fr] gap-3 py-3 border-b border-gray-300 dark:border-gray-700">
                            <span className={`self-start text-center text-xs font-bold px-2 py-1 ${COLOR[r.prioridad]}`}>{r.tipo}</span>
                            <div>
                                <p className="font-bold">{r.producto}</p>
                                <p className="text-sm">{r.detalle}</p>
                                <p className="text-sm font-semibold">→ {r.accion}</p>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </section>
    );
}
export default Prescriptiva;