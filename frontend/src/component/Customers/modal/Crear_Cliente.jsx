import { useState } from "react";
import { X } from "phosphor-react";

const VACIO = { nombre: '', tipo_doc: 'CC', documento: '', telefono: '', email: '' };
const TIPOS = ['CC', 'NIT', 'CE', 'TI', 'PAS'];

const Campo = ({ label, children, className = '' }) => (
    <label className={`flex flex-col gap-1 text-sm font-semibold ${className}`}>{label}{children}</label>
);
const input = 'h-10 px-2 border-2 border-gray-900 dark:border-gray-100 bg-transparent font-normal focus:outline-0';

function Crear_Cliente({ cliente, onGuardar, onCerrar }) {
    const editando = !!cliente;
    const [f, setF] = useState(cliente ? { ...VACIO, ...cliente } : VACIO);
    const [guardando, setGuardando] = useState(false);

    const set = (k) => (e) => setF(prev => ({ ...prev, [k]: e.target.value }));

    const guardar = async () => {
        if (guardando) return;
        setGuardando(true);
        try {
            const res = editando
                ? await window.api.updateCustomer(cliente.id, f)
                : await window.api.createCustomer(f);
            onGuardar(res);
            onCerrar();
        } catch (e) {
            alert(e.message.replace(/^Error invoking remote method '.*?': (Error: )?/, ''));
        } finally {
            setGuardando(false);
        }
    };

    const eliminar = async () => {
        if (!confirm(`¿Eliminar a "${cliente.nombre}"?`)) return;
        await window.api.deleteCustomer(cliente.id);
        onGuardar(null);
        onCerrar();
    };

    return (
        <div data-modal onClick={onCerrar} className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 animate-fade-in">
            <div onClick={(e) => e.stopPropagation()}
                 className="flex flex-col w-full max-w-xl max-h-[90vh] overflow-y-auto border-4 border-gray-900 dark:border-gray-100 bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100 animate-modal-in">

                <div className="shrink-0 flex items-center justify-between h-12 px-4 bg-gray-900 text-gray-100 dark:bg-gray-100 dark:text-gray-900">
                    <h2 className="font-bold text-lg">{editando ? 'Editar Cliente' : 'Crear Cliente'}</h2>
                    <button onClick={onCerrar}><X size={22} weight="bold" /></button>
                </div>

                <div className="grid grid-cols-2 gap-3 p-4">
                    <Campo label="Nombre *" className="col-span-2">
                        <input className={input} value={f.nombre} onChange={set('nombre')} autoFocus />
                    </Campo>

                    <Campo label="Tipo de documento">
                        <select className={`${input} dark:bg-gray-800`} value={f.tipo_doc} onChange={set('tipo_doc')}>
                            {TIPOS.map(t => <option key={t} value={t}>{t}</option>)}
                        </select>
                    </Campo>
                    <Campo label="Documento">
                        <input className={input} value={f.documento ?? ''} onChange={set('documento')} />
                    </Campo>

                    <Campo label="Teléfono">
                        <input className={input} value={f.telefono ?? ''} onChange={set('telefono')} />
                    </Campo>
                    <Campo label="Email">
                        <input className={input} type="email" value={f.email ?? ''} onChange={set('email')} />
                    </Campo>
                </div>

                <div className="flex gap-3 p-4 border-t-2 border-gray-900 dark:border-gray-100">
                    {editando && (
                        <button onClick={eliminar} className="px-4 h-11 font-bold border-2 border-red-600 text-red-600 hover:bg-red-600 hover:text-white transition">
                            Eliminar
                        </button>
                    )}
                    <button onClick={onCerrar} className="ml-auto px-6 h-11 font-bold border-2 border-gray-900 dark:border-gray-100">Cancelar</button>
                    <button onClick={guardar} disabled={guardando} className="px-6 h-11 font-bold bg-gray-900 text-gray-100 dark:bg-gray-100 dark:text-gray-900 disabled:opacity-50">
                        {editando ? 'Guardar cambios' : 'Crear'}
                    </button>
                </div>
            </div>
        </div>
    );
}

export default Crear_Cliente;