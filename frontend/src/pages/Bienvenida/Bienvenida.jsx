import { useState } from "react";
import { useNavigate } from "react-router";
import { CheckIcon } from "@phosphor-icons/react";
import { useTheme } from "../../hooks/useTheme";
import { PALETAS, leerPaleta, aplicarPaleta, muestra } from "../../utils/paleta";
import { msgError } from "../../utils/format";

const input = "h-10 px-2 border-2 border-gray-900 dark:border-gray-100 bg-transparent focus:outline-0";
const btn = "px-6 h-11 font-bold bg-gray-900 text-gray-100 dark:bg-gray-100 dark:text-gray-900 hover:opacity-90 disabled:opacity-40 transition";
const btnLinea = "px-6 h-11 font-bold border-2 border-gray-900 dark:border-gray-100 hover:bg-gray-200 dark:hover:bg-gray-700 transition";

const CAMPOS = [
    { k: 'negocio_nombre',    label: 'Nombre de tu negocio *', span: 2 },
    { k: 'negocio_nit',       label: 'NIT o documento' },
    { k: 'negocio_telefono',  label: 'Teléfono' },
    { k: 'negocio_ciudad',    label: 'Ciudad' },
    { k: 'negocio_direccion', label: 'Dirección' },
    { k: 'ticket_mensaje',    label: 'Mensaje al final del ticket', span: 2 },
];

function Bienvenida() {
    const navigate = useNavigate();
    const { isDark, toggleTheme } = useTheme();
    const [paso, setPaso] = useState(0);
    const [paleta, setPaleta] = useState(leerPaleta);
    const [guardando, setGuardando] = useState(false);
    const [f, setF] = useState({
        negocio_nombre: '', negocio_nit: '', negocio_telefono: '',
        negocio_ciudad: '', negocio_direccion: '', ticket_mensaje: '¡Gracias por su compra!',
    });
    const set = (k) => (e) => setF(p => ({ ...p, [k]: e.target.value }));

    const guardarNegocio = async () => {
        if (!f.negocio_nombre.trim()) return alert('Escribe el nombre de tu negocio.');
        setGuardando(true);
        try { await window.api.setConfig(f); setPaso(2); }
        catch (e) { alert(msgError(e)); }
        finally { setGuardando(false); }
    };

    const terminar = async (destino = '/') => {
        try { await window.api.completarBienvenida(); navigate(destino, { replace: true }); }
        catch (e) { alert(msgError(e)); }
    };

    const restaurar = async () => {
        try { await window.api.restaurarRespaldo(); }      // si elige uno válido, la app se reinicia sola
        catch (e) { alert(msgError(e)); }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100">
            <div className="w-full max-w-2xl flex flex-col gap-6 p-8 border-3 border-gray-900 dark:border-gray-100 bg-gray-50 dark:bg-gray-900 animate-fade-in">

                {/* progreso */}
                <div className="flex gap-2">
                    {[0, 1, 2, 3].map(i => (
                        <div key={i} className={`h-1.5 flex-1 ${i <= paso ? 'bg-gray-900 dark:bg-gray-100' : 'bg-gray-300 dark:bg-gray-700'}`} />
                    ))}
                </div>

                {paso === 0 && (
                    <>
                        <div>
                            <h1 className="text-3xl font-bold">Bienvenido a AlphimaPos</h1>
                            <p className="mt-2 text-gray-600 dark:text-gray-400">
                                Un punto de venta gratuito para tu emprendimiento. Configurarlo toma menos de un minuto.
                            </p>
                        </div>
                        <ul className="flex flex-col gap-2 text-sm">
                            <li><strong>Tus datos son tuyos:</strong> se guardan solo en este equipo. La app no envía nada a internet.</li>
                            <li><strong>Haz copias de seguridad</strong> desde Configuración → Respaldo, y guárdalas fuera de este equipo.</li>
                            <li><strong>No es facturación electrónica DIAN:</strong> los tickets no tienen validez fiscal.</li>
                        </ul>
                        <div className="flex items-center justify-between gap-4">
                            <button onClick={restaurar} className="text-sm underline text-left">
                                Ya usaba AlphimaPos: restaurar un respaldo
                            </button>
                            <button onClick={() => setPaso(1)} className={btn}>Comenzar</button>
                        </div>
                    </>
                )}

                {paso === 1 && (
                    <>
                        <div>
                            <h2 className="text-2xl font-bold">Tu negocio</h2>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Estos datos salen en el encabezado de tus tickets. Podrás cambiarlos luego.</p>
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            {CAMPOS.map(c => (
                                <label key={c.k} className={`flex flex-col gap-1 text-sm font-semibold ${c.span === 2 ? 'col-span-2' : ''}`}>
                                    {c.label}
                                    <input className={input} value={f[c.k]} onChange={set(c.k)} maxLength={200}
                                           autoFocus={c.k === 'negocio_nombre'} />
                                </label>
                            ))}
                        </div>
                        <div className="flex justify-between">
                            <button onClick={() => setPaso(0)} className={btnLinea}>Atrás</button>
                            <button onClick={guardarNegocio} disabled={guardando} className={btn}>Continuar</button>
                        </div>
                    </>
                )}

                {paso === 2 && (
                    <>
                        <div>
                            <h2 className="text-2xl font-bold">Apariencia</h2>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Elige cómo quieres ver la app. Lo cambias cuando quieras en Configuración.</p>
                        </div>

                        <div className="flex items-center justify-between py-2 border-b border-gray-300 dark:border-gray-700">
                            <span className="font-semibold">Modo</span>
                            <button onClick={toggleTheme} className={btnLinea}>{isDark ? 'Oscuro' : 'Claro'}</button>
                        </div>

                        <div className="grid grid-cols-3 gap-3">
                            {PALETAS.map(p => (
                                <button key={p.id} onClick={() => { aplicarPaleta(p.id); setPaleta(p.id); }}
                                    className={`relative text-left border-3 transition ${paleta === p.id ? 'border-gray-900 dark:border-gray-100' : 'border-gray-300 dark:border-gray-700 hover:border-gray-500'}`}>
                                    <div className="flex h-12">
                                        {muestra(p).map((c, i) => <div key={i} className="flex-1" style={{ background: c }} />)}
                                    </div>
                                    <p className="px-2 py-1 text-sm font-semibold">{p.nombre}</p>
                                    {paleta === p.id && (
                                        <span className="absolute top-1 right-1 flex items-center justify-center w-6 h-6 bg-gray-900 text-gray-100 dark:bg-gray-100 dark:text-gray-900">
                                            <CheckIcon size={14} weight="bold" />
                                        </span>
                                    )}
                                </button>
                            ))}
                        </div>

                        <div className="flex justify-between">
                            <button onClick={() => setPaso(1)} className={btnLinea}>Atrás</button>
                            <button onClick={() => setPaso(3)} className={btn}>Continuar</button>
                        </div>
                    </>
                )}

                {paso === 3 && (
                    <>
                        <div>
                            <h2 className="text-2xl font-bold">¡Todo listo, {f.negocio_nombre.trim()}!</h2>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Para hacer tu primera venta:</p>
                        </div>
                        <ol className="flex flex-col gap-3 list-decimal list-inside">
                            <li><strong>Crea tus productos</strong> en Almacén.</li>
                            <li><strong>Abre un turno</strong> en Caja, con el dinero con el que empiezas.</li>
                            <li><strong>Vende</strong> desde Crear factura.</li>
                        </ol>
                        <div className="flex justify-between">
                            <button onClick={() => terminar('/')} className={btnLinea}>Ir al inicio</button>
                            <button onClick={() => terminar('/storehouse')} className={btn}>Crear mi primer producto</button>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}
export default Bienvenida;