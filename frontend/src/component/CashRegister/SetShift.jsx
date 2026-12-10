import { useState } from "react";
import { COP, fechaHora, msgError } from "../../utils/format";
import Cerrar_Turno from "./modal/Cerrar_Turno";
import Arqueo from "./modal/Arqueo";

const caja = "border-3 border-gray-800 dark:border-gray-100 text-gray-900 dark:text-gray-100";
const boton = `${caja} font-bold hover:bg-gray-200 dark:hover:bg-gray-700 transition disabled:opacity-40 disabled:cursor-not-allowed`;

const Dato = ({ label, children }) => (
    <div className="flex justify-between py-2 border-b border-gray-300 dark:border-gray-700">
        <span className="text-gray-500 dark:text-gray-400">{label}</span>
        <span className="font-semibold">{children}</span>
    </div>
);

function SetShift({ turno, recargar, verHistorial, aviso }) {
    const [monto, setMonto] = useState('');
    const [abriendo, setAbriendo] = useState(false);
    const [modalCierre, setModalCierre] = useState(false);
    const [arqueo, setArqueo] = useState(null);

    const abrir = async () => {
        if (abriendo) return;
        setAbriendo(true);
        try {
            await window.api.abrirTurno({ monto: Number(monto || 0) });
            setMonto('');
            await recargar();
        } catch (e) { alert(msgError(e)); }
        finally { setAbriendo(false); }
    };

    const alCerrar = async (cerrado) => {
        await recargar();
        setArqueo(await window.api.getTurnoById(cerrado.id));   // muestra el arqueo del turno recién cerrado
    };

    return (
        <div className="flex justify-center items-start gap-4 p-4">


            {turno === null && aviso && (
                <p className="mx-auto mt-4 max-w-xl p-3 text-center font-semibold bg-amber-100 text-amber-900 border-2 border-amber-500">
                    {aviso}
                </p>
            )}

            <div className="grid grid-cols-[repeat(10,100px)] grid-rows-[repeat(5,86px)] gap-3">

                {/* panel principal */}
                <div className={`flex flex-col gap-3 p-4 col-span-10 row-span-4 overflow-y-auto ${caja}`}>
                    {turno === undefined && <p className="m-auto">Cargando…</p>}

                    {turno === null && (
                        <div className="m-auto w-full max-w-sm flex flex-col gap-4">
                            <h2 className="text-2xl font-bold text-center">Caja cerrada</h2>
                            <label className="flex flex-col gap-1 text-sm font-semibold">Monto inicial de apertura
                                <input type="number" min="0" step="any" value={monto} autoFocus
                                       onChange={(e) => setMonto(e.target.value)}
                                       onKeyDown={(e) => e.key === 'Enter' && abrir()}
                                       className="h-12 px-3 text-xl border-2 border-gray-900 dark:border-gray-100 bg-transparent font-normal focus:outline-0" />
                            </label>
                            <button onClick={abrir} disabled={abriendo}
                                    className="h-12 font-bold bg-gray-900 text-gray-100 dark:bg-gray-100 dark:text-gray-900 disabled:opacity-50">
                                Abrir caja
                            </button>
                        </div>
                    )}

                    {turno && (
                        <div className="grid grid-cols-2 gap-x-8">
                            <div>
                                <h2 className="text-xl font-bold mb-2">Turno abierto</h2>
                                <Dato label="Abierto desde">{fechaHora(turno.abierto_at)}</Dato>
                                <Dato label="Monto inicial">{COP.format(turno.monto_apertura)}</Dato>
                                <Dato label="Ventas">{turno.ventas}</Dato>
                                <Dato label="Total vendido">{COP.format(turno.total_ventas)}</Dato>
                            </div>
                            <div>
                                <h2 className="text-xl font-bold mb-2">Por forma de pago</h2>
                                {turno.por_pago.length === 0
                                    ? <p className="text-gray-500 py-2">Sin ventas todavía</p>
                                    : turno.por_pago.map(p => <Dato key={p.nombre} label={p.nombre}>{COP.format(p.monto)}</Dato>)}
                                <div className="flex justify-between items-end pt-4">
                                    <span className="font-semibold">Efectivo esperado</span>
                                    <span className="text-3xl font-bold">{COP.format(turno.efectivo_esperado_calc)}</span>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                <button onClick={verHistorial} className={`col-span-4 ${boton}`}>Historial de turnos</button>
                <button onClick={() => setArqueo(turno)} disabled={!turno} className={`col-span-3 ${boton}`}>Imprimir arqueo</button>
                <button onClick={() => setModalCierre(true)} disabled={!turno}
                        className="col-span-3 font-bold border-3 border-red-600 text-red-600 hover:bg-red-600 hover:text-white transition disabled:opacity-40 disabled:cursor-not-allowed">
                    Cerrar turno
                </button>
            </div>

            {modalCierre && <Cerrar_Turno turno={turno} onCerrado={alCerrar} onCerrar={() => setModalCierre(false)} />}
            {arqueo && <Arqueo turno={arqueo} onCerrar={() => setArqueo(null)} />}
        </div>
    );
}
export default SetShift;