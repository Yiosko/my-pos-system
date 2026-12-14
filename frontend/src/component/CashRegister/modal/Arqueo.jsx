import { COP, fechaHora } from "../../../utils/format";

const Barra = ({ children }) => <p className="bg-black text-white text-center font-bold my-1 py-0.5">{children}</p>;
const Linea = ({ a, b, fuerte }) => (
    <div className={`flex justify-between ${fuerte ? 'font-bold text-lg' : ''}`}><span>{a}</span><span>{b}</span></div>
);

function Arqueo({ turno, onCerrar }) {
    const cerrado = !!turno.cerrado_at;
    const esperado = cerrado ? turno.efectivo_esperado : turno.efectivo_esperado_calc;

    return (
        <div data-modal onClick={onCerrar} className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 animate-fade-in">
            <div onClick={(e) => e.stopPropagation()}
                 className="flex flex-col max-h-[90vh] bg-gray-100 dark:bg-gray-800 border-4 border-gray-900 dark:border-gray-100 animate-modal-in">

                <div className="overflow-y-auto p-2">
                    <div id="factura" className="w-80 p-3 bg-white text-black text-[15px] leading-tight font-mono">
                        <Barra>*** ARQUEO DE CAJA ***</Barra>
                        <p>Apertura: {fechaHora(turno.abierto_at)}</p>
                        <p>Cierre:   {cerrado ? fechaHora(turno.cerrado_at) : 'TURNO ABIERTO'}</p>

                        <Barra>*** VENTAS ***</Barra>
                        <Linea a="Cantidad" b={turno.ventas} />
                        <Linea a="Total vendido" b={COP.format(turno.total_ventas)} fuerte />
                        {turno.por_pago.map(p => <Linea key={p.nombre} a={p.nombre} b={COP.format(p.monto)} />)}

                        <Barra>*** EFECTIVO ***</Barra>
                        <Linea a="Monto inicial" b={COP.format(turno.monto_apertura)} />
                        <Linea a="Esperado" b={COP.format(esperado)} />
                        {cerrado && <>
                            <Linea a="Contado" b={COP.format(turno.efectivo_contado)} />
                            <Linea a="Diferencia" b={COP.format(turno.diferencia)} fuerte />
                        </>}
                        {turno.notas && <p className="mt-2">Notas: {turno.notas}</p>}
                    </div>
                </div>

                <div className="flex">
                    <button onClick={onCerrar} className="px-6 h-12 font-bold bg-gray-300 text-gray-900 dark:bg-gray-600 dark:text-gray-100">Cerrar</button>
                    <button onClick={() => window.print()} className="flex-1 h-12 font-bold bg-green-600 text-white hover:bg-green-500 transition">Imprimir</button>
                </div>
            </div>
        </div>
    );
}
export default Arqueo;