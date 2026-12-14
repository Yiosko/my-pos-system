import { useState } from "react";
import { X } from "phosphor-react";
import { COP, msgError } from "../../../utils/format";

function Cerrar_Turno({ turno, onCerrado, onCerrar }) {
    const [contado, setContado] = useState('');
    const [notas, setNotas] = useState('');
    const [guardando, setGuardando] = useState(false);

    const dif = contado === '' ? null : Number(contado) - turno.efectivo_esperado_calc;
    const colorDif = dif === 0 ? 'text-green-600' : dif < 0 ? 'text-red-600' : 'text-amber-500';

    const cerrar = async () => {
        if (contado === '' || guardando) return;
        if (!confirm('¿Cerrar la caja? No se puede deshacer.')) return;
        setGuardando(true);
        try {
            const cerrado = await window.api.cerrarTurno({ contado: Number(contado), notas });
            onCerrar();
            await onCerrado(cerrado);
        } catch (e) { alert(msgError(e)); setGuardando(false); }
    };

    return (
        <div data-modal onClick={onCerrar} className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 animate-fade-in">
            <div onClick={(e) => e.stopPropagation()}
                 className="w-full max-w-md border-4 border-gray-900 dark:border-gray-100 bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100 animate-modal-in">

                <div className="flex items-center justify-between h-12 px-4 bg-gray-900 text-gray-100 dark:bg-gray-100 dark:text-gray-900">
                    <h2 className="font-bold text-lg">Cerrar turno</h2>
                    <button onClick={onCerrar}><X size={22} weight="bold" /></button>
                </div>

                <div className="p-4 flex flex-col gap-3">
                    <div className="flex justify-between">
                        <span>Efectivo esperado</span>
                        <b>{COP.format(turno.efectivo_esperado_calc)}</b>
                    </div>

                    <label className="flex flex-col gap-1 text-sm font-semibold">Efectivo contado
                        <input type="number" min="0" step="any" value={contado} autoFocus
                               onChange={(e) => setContado(e.target.value)}
                               className="h-12 px-3 text-xl border-2 border-gray-900 dark:border-gray-100 bg-transparent font-normal focus:outline-0" />
                    </label>

                    <div className="flex justify-between text-lg">
                        <span>Diferencia</span>
                        <b className={dif === null ? '' : colorDif}>{dif === null ? '—' : COP.format(dif)}</b>
                    </div>

                    <label className="flex flex-col gap-1 text-sm font-semibold">Notas (opcional)
                        <textarea value={notas} onChange={(e) => setNotas(e.target.value)}
                                  className="h-20 px-2 py-1 border-2 border-gray-900 dark:border-gray-100 bg-transparent font-normal focus:outline-0" />
                    </label>
                </div>

                <div className="flex gap-3 p-4 border-t-2 border-gray-900 dark:border-gray-100">
                    <button onClick={onCerrar} className="ml-auto px-6 h-11 font-bold border-2 border-gray-900 dark:border-gray-100">Cancelar</button>
                    <button onClick={cerrar} disabled={contado === '' || guardando}
                            className="px-6 h-11 font-bold bg-red-600 text-white disabled:opacity-50">
                        Cerrar caja
                    </button>
                </div>
            </div>
        </div>
    );
}
export default Cerrar_Turno;