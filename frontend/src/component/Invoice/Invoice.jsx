const COP = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 });
const fecha = (s) => new Date(s.replace(' ', 'T') + 'Z').toLocaleString('es-CO');

import { CheckCircle } from "phosphor-react";

import Voucher from "./invokar/Voucher";

function Invoice ({venta, nuVenta}){
    const f = new Date(venta.created_at.replace(' ', 'T') + 'Z');
    
    return (<>
        <div className="flex justify-center items-start gap-4 p-4">
            <div className="grid grid-cols-[repeat(5,200px)] grid-rows-[repeat(4,105px)] gap-3">
                <div className="col-span-3 row-span-2 border-3 border-gray-800 dark:border-gray-100">
                    <div className="flex items-center gap-4 bg-gray-900 text-white p-5">
                        <CheckCircle size={40} />
                        <div>
                            <p className="text-sm">Venta realizada con éxito por</p>
                            <p className="text-xl font-bold">{COP.format(venta.total)}</p>
                        </div>
                    </div>

                    <div className="flex-1 overflow-y-auto p-3 flex flex-col text-gray-900 dark:text-gray-100">
                        <p><b>Fecha:</b> {f.toLocaleString('es-CO', { dateStyle: 'full', timeStyle: 'short' })}</p>
                        <p><b>Venta No:</b> {venta.numero}</p>
                        <p><b>Cliente:</b> {venta.cliente_nombre}</p>
                        <p><b>Productos:</b> {venta.items.length}</p>
                    </div>

                </div>

                <button onClick={() => window.print()}
                        className="col-span-3 row-span-1 row-start-3 border-3 font-bold border-gray-900 dark:border-gray-100 text-gray-900 dark:text-gray-100">
                        Imprimir
                </button>

                <button onClick={nuVenta}
                        className="col-span-3 row-span-1  row-start-4 font-bold bg-gray-900 text-gray-100 dark:bg-gray-100 dark:text-gray-900">
                        Nueva venta
                </button>
                
                <div className="flex justify-center items-start col-span-2 row-span-4 row-start-1 overflow-y-auto">
                    <Voucher venta={venta}/>
                </div>      
            </div>
        </div>
    </>)
}

export default Invoice;