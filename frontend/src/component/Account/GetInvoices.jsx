import { useEffect, useState } from "react";

import Print_Invoice from "./modal/Print_Invoice";

const COP = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 });

const aUTC = (v) => v ? new Date(v).toISOString().slice(0, 19).replace('T', ' ') : null;
const hora = (s) => new Date(s.replace(' ', 'T') + 'Z').toLocaleString('es-CO');

function GetInvoices() {
    const [invoices, setInvoices] = useState([]);
    const [desde, setDesde] = useState('');
    const [hasta, setHasta] = useState('');
    const [detalle, setDetalle] = useState(null);

    const cargar = () =>
        window.api.getInvoices({ desde: aUTC(desde), hasta: aUTC(hasta) }).then(setInvoices);

    useEffect(() => { cargar(); }, [desde, hasta]);

    const abrir = async (id) => setDetalle(await window.api.getInvoice(id));

    const total = invoices.reduce((a, v) => a + v.total, 0);

    return (
        <div className="flex justify-center items-start gap-4 p-4">
            <div className="grid grid-cols-[repeat(10,100px)] grid-rows-[repeat(5,84px)] gap-3">

                {/* filtros */}
                <div className="flex flex-col gap-3 p-3 col-span-3 row-span-5 border-3 border-gray-800 dark:border-gray-100 text-gray-900 dark:text-gray-100">
                    <label className="text-sm font-semibold flex flex-col gap-1">Desde
                        <input type="datetime-local" value={desde} onChange={e => setDesde(e.target.value)}
                               className="h-10 px-2 border-2 border-gray-900 dark:border-gray-100 bg-transparent" />
                    </label>
                    <label className="text-sm font-semibold flex flex-col gap-1">Hasta
                        <input type="datetime-local" value={hasta} onChange={e => setHasta(e.target.value)}
                               className="h-10 px-2 border-2 border-gray-900 dark:border-gray-100 bg-transparent" />
                    </label>
                    <button onClick={() => { setDesde(''); setHasta(''); }} className="text-sm underline text-left">Limpiar filtros</button>

                    <div className="mt-auto border-t-2 border-gray-900 dark:border-gray-100 pt-3">
                        <p className="text-sm">{invoices.length} facturas</p>
                        <p className="text-2xl font-bold">{COP.format(total)}</p>
                    </div>
                </div>

                {/* lista */}
                <div className="flex flex-col overflow-hidden col-span-7 row-span-5 border-3 border-gray-800 dark:border-gray-100">
                    <div className="shrink-0 grid grid-cols-4 h-12 items-center px-3 font-bold bg-gray-900 text-gray-100 dark:bg-gray-100 dark:text-gray-900">
                        <span>N°</span><span>Fecha</span><span>Cliente</span><span className="text-right">Total</span>
                    </div>

                    <div className="flex-1 min-h-0 overflow-y-auto">
                        {invoices.length === 0 ? (
                            <p className="p-6 text-center text-gray-500">No hay facturas en este rango</p>
                        ) : invoices.map(v => (
                            <button key={v.id} onClick={() => abrir(v.id)}
                                className="w-full grid grid-cols-4 px-3 py-3 text-left border-b border-gray-300 dark:border-gray-700 text-gray-900 dark:text-gray-100 hover:bg-gray-200 dark:hover:bg-gray-700 transition">
                                <span className="font-semibold">{v.numero}</span>
                                <span className="text-sm">{hora(v.created_at)}</span>
                                <span className="truncate">{v.cliente_nombre}</span>
                                <span className="text-right font-bold">{COP.format(v.total)}</span>
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* detalle / reimpresión */}
            {detalle && <Print_Invoice venta={detalle} onCerrar={() => setDetalle(null)} />}
        </div>
    );
}
export default GetInvoices;