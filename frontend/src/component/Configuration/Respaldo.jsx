import { useEffect, useState } from "react";
import { msgError } from "../../utils/format";

const peso = (b) => b > 1048576 ? `${(b / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`;
const fecha = (iso) => new Date(iso).toLocaleString('es-CO', { dateStyle: 'medium', timeStyle: 'short' });

const btn = `h-11 px-5 font-bold bg-gray-900 text-gray-100 dark:bg-gray-100 dark:text-gray-900
             hover:bg-gray-800 hover:dark:bg-gray-200 transition disabled:opacity-40`;

function Respaldo() {
    const [info, setInfo] = useState(null);
    const [ocupado, setOcupado] = useState(false);
    const [aviso, setAviso] = useState(null);   // { tipo: 'ok' | 'error', texto }

    const cargar = () => window.api.infoRespaldos().then(setInfo);
    useEffect(() => { cargar(); }, []);

    const crear = async () => {
        setOcupado(true); setAviso(null);
        try {
            const r = await window.api.crearRespaldo();
            if (r.ok) setAviso({ tipo: 'ok', texto: `Respaldo guardado en ${r.ruta}` });
        } catch (e) {
            setAviso({ tipo: 'error', texto: msgError(e) });
        } finally { setOcupado(false); }
    };

    const restaurar = async () => {
        setOcupado(true); setAviso(null);
        try {
            await window.api.restaurarRespaldo();     // si todo sale bien, la app se reinicia sola
        } catch (e) {
            setAviso({ tipo: 'error', texto: msgError(e) });
            setOcupado(false);
        }
    };

    return (
        <div className="flex flex-col gap-6 max-w-2xl">
            <h2 className="text-xl font-bold">Respaldo de datos</h2>

            <section className="flex flex-col gap-2 p-4 border-3 border-gray-900 dark:border-gray-100">
                <h3 className="font-bold">Crear respaldo</h3>
                <p className="text-sm opacity-80">
                    Guarda una copia de productos, clientes, ventas y turnos. Guárdala fuera de este equipo
                    (memoria USB, OneDrive, Google Drive) para que te sirva si el computador falla.
                </p>
                <button onClick={crear} disabled={ocupado} className={`${btn} self-start`}>Crear respaldo</button>
            </section>

            <section className="flex flex-col gap-2 p-4 border-3 border-gray-900 dark:border-gray-100">
                <h3 className="font-bold">Restaurar respaldo</h3>
                <p className="text-sm opacity-80">
                    Reemplaza todos los datos actuales por los de un archivo de respaldo.
                    Antes se guarda una copia de lo actual y la aplicación se reinicia.
                </p>
                <button onClick={restaurar} disabled={ocupado} className={`${btn} self-start`}>Restaurar desde un archivo…</button>
            </section>

            {aviso && (
                <p className={`p-3 border-2 ${aviso.tipo === 'ok' ? 'border-green-700' : 'border-red-700'}`}>{aviso.texto}</p>
            )}

            <section className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                    <h3 className="font-bold">Copias en este equipo</h3>
                    <button onClick={() => window.api.abrirCarpetaRespaldos()} className="text-sm underline">Abrir carpeta</button>
                </div>
                <p className="text-sm opacity-80">Cada día se guarda una automática (se conservan las 7 últimas).</p>

                {info?.archivos.length ? info.archivos.map(a => (
                    <div key={a.nombre} className="flex justify-between gap-4 py-1 border-b border-gray-300 dark:border-gray-700 text-sm">
                        <span className="truncate">{a.nombre}</span>
                        <span className="shrink-0 opacity-70">{fecha(a.fecha)} · {peso(a.bytes)}</span>
                    </div>
                )) : <p className="text-sm opacity-70">Todavía no hay copias.</p>}
            </section>
        </div>
    );
}
export default Respaldo;