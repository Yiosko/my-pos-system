import { useEffect, useMemo, useState } from "react";
import { msgError } from "../../utils/format";

const COLOR = {
    alta: 'bg-red-600 text-white',
    media: 'bg-amber-500 text-black',
    baja: 'bg-gray-400 text-black',
};
const BORDE = {
    alta: 'border-l-red-600',
    media: 'border-l-amber-500',
    baja: 'border-l-gray-400',
};

function Prescriptiva() {
    const [d, setD] = useState(null);
    const [cargando, setCargando] = useState(false);
    const [prioridad, setPrioridad] = useState('todas');
    const [tipo, setTipo] = useState('todos');
    const [q, setQ] = useState('');
    const [hora, setHora] = useState(null);

    const cargar = () => {
        setCargando(true);
        window.api.getPrescriptiva()
            .then((r) => { setD(r); setHora(new Date()); })
            .catch((e) => alert(msgError(e)))
            .finally(() => setCargando(false));
    };
    useEffect(cargar, []);

    const tipos = useMemo(
        () => [...new Set((d?.recomendaciones || []).map((r) => r.tipo))],
        [d]
    );

    const lista = useMemo(() => {
        const t = q.trim().toLowerCase();
        return (d?.recomendaciones || []).filter((r) =>
            (prioridad === 'todas' || r.prioridad === prioridad) &&
            (tipo === 'todos' || r.tipo === tipo) &&
            (!t || String(r.producto).toLowerCase().includes(t))
        );
    }, [d, prioridad, tipo, q]);

    if (!d) return <p>Cargando…</p>;

    const Contador = ({ clave, n, texto }) => (
        <button
            type="button"
            onClick={() => setPrioridad(prioridad === clave ? 'todas' : clave)}
            className={`px-3 py-1 cursor-pointer ${COLOR[clave]} ${prioridad === clave ? 'ring-2 ring-offset-2 ring-black dark:ring-white' : 'opacity-90'}`}
        >
            {n} {texto}
        </button>
    );

    return (
        <section className="max-w-4xl flex flex-col gap-4">
            <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold">Prescriptiva</h2>
                <button
                    type="button"
                    onClick={cargar}
                    disabled={cargando}
                    className="text-sm px-3 py-1 border border-gray-400 cursor-pointer disabled:opacity-50"
                >
                    {cargando ? 'Actualizando…' : 'Actualizar'}
                </button>
            </div>

            <p className="text-sm text-gray-500 dark:text-gray-400">
                Qué hacer según lo que vendiste en los últimos 30 días. Son reglas sencillas sobre tus ventas y tu stock,
                no una predicción: úsalas como guía.
                {hora && <> Análisis de las {hora.toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' })}.</>}
            </p>

            <div className="flex flex-wrap gap-3 text-sm font-semibold">
                <Contador clave="alta" n={d.resumen.alta} texto="urgentes" />
                <Contador clave="media" n={d.resumen.media} texto="importantes" />
                <Contador clave="baja" n={d.resumen.baja} texto="a revisar" />
            </div>

            <div className="flex flex-wrap gap-3 text-sm">
                <select value={tipo} onChange={(e) => setTipo(e.target.value)}
                    className="border border-gray-400 px-2 py-1 bg-transparent">
                    <option value="todos">Todos los tipos</option>
                    {tipos.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
                <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar producto…"
                    className="border border-gray-400 px-2 py-1 bg-transparent flex-1 min-w-48" />
            </div>

            {d.recomendaciones.length === 0 ? (
                <p className="p-4 border border-green-600 text-green-700 dark:text-green-400">
                    ✓ Todo en orden: no hay nada que atender por ahora.
                </p>
            ) : lista.length === 0 ? (
                <p className="text-gray-500 dark:text-gray-400">Ninguna recomendación coincide con los filtros.</p>
            ) : (
                <div className="flex flex-col gap-2">
                    {lista.map((r, i) => (
                        <div key={i}
                            className={`grid grid-cols-[7rem_1fr] gap-3 p-3 border border-gray-300 dark:border-gray-700 border-l-4 ${BORDE[r.prioridad]}`}>
                            <span className={`self-start text-center text-xs font-bold px-2 py-1 ${COLOR[r.prioridad]}`}>{r.tipo}</span>
                            <div>
                                <p className="font-bold">{r.producto}</p>
                                <p className="text-sm">{r.detalle}</p>
                                <p className="text-sm font-semibold mt-1">→ {r.accion}</p>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <p className="text-xs text-gray-500">Mostrando {lista.length} de {d.recomendaciones.length}.</p>
        </section>
    );
}
export default Prescriptiva;