import { useEffect, useState } from "react";
import { msgError } from "../../utils/format";

import LogoNegocio from "./LogoNegocio";

const CAMPOS = [
    { k: 'negocio_nombre',       label: 'Nombre comercial *', span: 2 },
    { k: 'negocio_razon_social', label: 'Razón social',       span: 2 },
    { k: 'negocio_nit',          label: 'NIT' },
    { k: 'negocio_telefono',     label: 'Teléfono' },
    { k: 'negocio_direccion',    label: 'Dirección' },
    { k: 'negocio_ciudad',       label: 'Ciudad' },
    { k: 'negocio_correo',       label: 'Correo', span: 2, type: 'email' },
    { k: 'ticket_mensaje',       label: 'Mensaje final del ticket', span: 2 },
];

const input = "h-10 px-2 border-2 border-gray-900 dark:border-gray-100 bg-transparent font-normal focus:outline-0";

function Negocio() {
    const [original, setOriginal] = useState(null);
    const [f, setF] = useState(null);
    const [guardando, setGuardando] = useState(false);
    const [ok, setOk] = useState(false);

    useEffect(() => { window.api.getConfig().then(c => { setOriginal(c); setF(c); }); }, []);

    if (!f) return <p>Cargando…</p>;

    const hayCambios = JSON.stringify(f) !== JSON.stringify(original);
    const set = (k) => (e) => { setOk(false); setF(prev => ({ ...prev, [k]: e.target.value })); };

    const guardar = async () => {
        if (guardando) return;
        setGuardando(true);
        try {
            const res = await window.api.setConfig(f);
            setOriginal(res); setF(res); setOk(true);
            setTimeout(() => setOk(false), 2500);
        } catch (e) { alert(msgError(e)); }
        finally { setGuardando(false); }
    };

    return (
        <section className="max-w-4xl flex flex-col gap-5">
            <h2 className="text-xl font-bold">Datos del negocio</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">
                Aparecen en el encabezado de las facturas y tickets que imprimas.
            </p>

            <div className="flex flex-wrap gap-8">
                {/* formulario */}
                <div className="flex-1 min-w-80 grid grid-cols-2 gap-3 content-start">
                    {CAMPOS.map(c => (
                        <label key={c.k} className={`flex flex-col gap-1 text-sm font-semibold ${c.span === 2 ? 'col-span-2' : ''}`}>
                            {c.label}
                            <input className={input} type={c.type ?? 'text'} value={f[c.k] ?? ''} onChange={set(c.k)} maxLength={200} />
                        </label>
                    ))}

                    <LogoNegocio valor={f.negocio_logo} onChange={(v) => { setOk(false); setF(prev => ({ ...prev, negocio_logo: v })); }} />

                    <div className="col-span-2 flex items-center gap-3 pt-2">
                        <button onClick={guardar} disabled={!hayCambios || guardando}
                            className="px-6 h-11 font-bold bg-gray-900 text-gray-100 dark:bg-gray-100 dark:text-gray-900 disabled:opacity-40">
                            Guardar cambios
                        </button>
                        {hayCambios && <button onClick={() => setF(original)} className="text-sm underline">Descartar</button>}
                        {ok && <span className="text-sm font-semibold text-green-600">Guardado ✓</span>}
                    </div>
                </div>

                {/* vista previa */}
                <div className="w-72">
                    <p className="text-sm font-semibold mb-2">Vista previa</p>
                    <div className="bg-white text-black font-mono text-[15px] leading-tight p-3">
                        <p className="bg-black text-white text-center font-bold my-1 py-0.5">DATOS DEL VENDEDOR</p>
                        {f.negocio_logo && <img src={f.negocio_logo} alt="" className="mx-auto my-1 max-w-[70%]" />}
                        <div className="text-center">
                            <p>{f.negocio_nombre}</p>
                            {f.negocio_razon_social && <p>{f.negocio_razon_social}</p>}
                            {f.negocio_nit && <p>NIT {f.negocio_nit}</p>}
                            {f.negocio_correo && <p>{f.negocio_correo}</p>}
                            {f.negocio_direccion && <p>{f.negocio_direccion}{f.negocio_ciudad && ` - ${f.negocio_ciudad}`}</p>}
                            {f.negocio_telefono && <p>Tel: {f.negocio_telefono}</p>}
                        </div>
                        <p className="text-center mt-4">{f.ticket_mensaje}</p>
                    </div>
                </div>
            </div>
        </section>
    );
}

export default Negocio;