import { useEffect } from "react";
import { X } from "phosphor-react";
import Voucher from "../../Invoice/invokar/Voucher";

const COP = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 });
const fecha = (s) => new Date(s.replace(' ', 'T') + 'Z')
    .toLocaleString('es-CO', { dateStyle: 'long', timeStyle: 'short' });

const Fila = ({ label, children }) => (
    <div className="flex justify-between gap-4 py-2 border-b border-gray-300 dark:border-gray-700 text-sm">
        <span className="text-gray-500 dark:text-gray-400">{label}</span>
        <span className="font-semibold text-right">{children}</span>
    </div>
);

function Print_Invoice({ venta, onCerrar }) {
    useEffect(() => {
        const h = (e) => e.key === 'Escape' && onCerrar();
        window.addEventListener('keydown', h);
        return () => window.removeEventListener('keydown', h);
    }, [onCerrar]);

    return (
        <div data-modal onClick={onCerrar} className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 animate-fade-in">
            <div onClick={(e) => e.stopPropagation()}
                 className="flex w-full max-w-3xl max-h-[70vh] border-4 border-gray-900 dark:border-gray-100 bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100 animate-modal-in">

                <div className="shrink-0 overflow-y-auto p-2 bg-gray-200 dark:bg-gray-700">
                    <Voucher venta={venta} />
                </div>

                <div className="flex-1 min-w-0 flex flex-col">
                    <div className="flex items-start justify-between p-4 bg-gray-900 text-gray-100 dark:bg-gray-100 dark:text-gray-900">
                        <div>
                            <p className="text-xs opacity-70">Venta No.</p>
                            <p className="text-2xl font-bold">{venta.numero}</p>
                        </div>
                        <button onClick={onCerrar} title="Cerrar (Esc)"><X size={22} weight="bold" /></button>
                    </div>

                    <div className="flex-1 overflow-y-auto p-4">
                        <Fila label="Fecha">{fecha(venta.created_at)}</Fila>
                        <Fila label="Cliente">{venta.cliente_nombre}</Fila>
                        <Fila label="Documento">{venta.cliente_tipo_doc} {venta.cliente_documento}</Fila>
                        <Fila label="Productos">{venta.items.length}</Fila>

                        {venta.pagos.map((p, i) => (
                            <Fila key={i} label={p.nombre}>{COP.format(p.monto)}</Fila>
                        ))}

                        <Fila label="Cambio">{COP.format(venta.cambio)}</Fila>

                        <div className="flex justify-between items-end pt-4">
                            <span className="text-sm font-semibold">Total</span>
                            <span className="text-3xl font-bold">{COP.format(venta.total)}</span>
                        </div>
                    </div>

                    <div className="flex">
                        <button onClick={onCerrar}
                            className="px-6 h-14 font-bold bg-gray-300 text-gray-900 hover:bg-gray-400 dark:bg-gray-600 dark:text-gray-100 dark:hover:bg-gray-500 transition">
                            Cerrar
                        </button>
                        <button onClick={() => window.print()}
                            className="flex-1 flex items-center justify-center gap-2 h-14 font-bold bg-green-600 text-white hover:bg-green-500 transition">
                                 Imprimir
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Print_Invoice;