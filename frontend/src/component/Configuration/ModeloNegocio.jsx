import { useEffect, useState } from "react";
import { MODELOS, MODULOS } from "../../utils/modelos";
import { msgError } from "../../utils/format";

function ModeloNegocio() {
    const [orig, setOrig] = useState(null);
    const [f, setF] = useState(null);
    const [guardando, setGuardando] = useState(false);
    const [ok, setOk] = useState(false);

    useEffect(() => { window.api.getConfig().then(c => { setOrig(c); setF(c); }); }, []);
    if (!f) return <p>Cargando…</p>;

    const hayCambios = ['modelo_negocio', ...MODULOS.map(m => m.k)].some(k => f[k] !== orig[k]);

    const elegirModelo = (m) => setF(p => ({ ...p, modelo_negocio: m.id, ...(m.flags ?? {}) }));
    const alternar = (k) => setF(p => ({ ...p, [k]: p[k] === '1' ? '0' : '1', modelo_negocio: 'personalizado' }));

    const guardar = async () => {
        setGuardando(true);
        try {
            const datos = Object.fromEntries(['modelo_negocio', ...MODULOS.map(m => m.k)].map(k => [k, f[k]]));
            const res = await window.api.setConfig(datos);
            setOrig(res); setF(res); setOk(true);
            setTimeout(() => setOk(false), 2500);
        } catch (e) { alert(msgError(e)); }
        finally { setGuardando(false); }
    };

    return (
        <section className="max-w-3xl flex flex-col gap-6">
            <div>
                <h2 className="text-xl font-bold">Modelo de negocio</h2>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                    Elige el que más se parezca a tu negocio: la aplicación mostrará solo lo que necesitas. Puedes ajustar los módulos a mano.
                </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
                {MODELOS.map(m => {
                    const activo = f.modelo_negocio === m.id;
                    return (
                        <button key={m.id} onClick={() => elegirModelo(m)}
                            className={`text-left p-4 border-3 transition
                                ${activo ? 'border-gray-900 dark:border-gray-100 bg-gray-200 dark:bg-gray-700'
                                         : 'border-gray-300 dark:border-gray-700 hover:border-gray-500'}`}>
                            <p className="font-bold">{m.nombre}</p>
                            <p className="text-sm text-gray-600 dark:text-gray-400">{m.descr}</p>
                        </button>
                    );
                })}
            </div>

            <div className="flex flex-col">
                <p className="font-semibold mb-1">Módulos activos</p>
                {MODULOS.map(m => (
                    <label key={m.k} className={`flex items-center justify-between gap-4 py-3 border-b border-gray-300 dark:border-gray-700 ${m.listo ? '' : 'opacity-50'}`}>
                        <span>
                            <span className="font-semibold">{m.nombre}</span>
                            {!m.listo && <span className="ml-2 text-xs uppercase">Próximamente</span>}
                            <span className="block text-sm text-gray-500 dark:text-gray-400">{m.descr}</span>
                        </span>
                        <input type="checkbox" className="w-5 h-5" disabled={!m.listo}
                               checked={f[m.k] === '1'} onChange={() => alternar(m.k)} />
                    </label>
                ))}
            </div>

            <div className="flex items-center gap-3">
                <button onClick={guardar} disabled={!hayCambios || guardando}
                    className="px-6 h-11 font-bold bg-gray-900 text-gray-100 dark:bg-gray-100 dark:text-gray-900 disabled:opacity-40">
                    Guardar cambios
                </button>
                {hayCambios && <button onClick={() => setF(orig)} className="text-sm underline">Descartar</button>}
                {ok && <span className="text-sm font-semibold text-green-600">Guardado ✓</span>}
            </div>
        </section>
    );
}
export default ModeloNegocio;