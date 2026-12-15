import { FlagPennantIcon, UserFocusIcon } from "@phosphor-icons/react";
import {MagnifyingGlass, User, UserCircle, X} from "phosphor-react";
import { useEffect, useState } from "react";

import Modal_Pago from "./modal/Modal_Pago";


function GetPayments ({CONSUMIDOR, cliente, pagos, setPagos, setCliente, valorPagar, setStep, carrito, setVenta, pagoCompleto }) {
    const [modalAbierta, setModalAbierta] = useState(false);

    const [metodos, setMetodos] = useState([]);
    useEffect(() => { window.api.getPayments().then(setMetodos); }, []);
    

    const [clientes, setClientes] = useState([]);
    const [ultimo, setUltimo] = useState(null);
    const mostrado = cliente ?? ultimo;

    const totalPagado = pagos.reduce((a, p) => a + p.monto, 0);
    const faltante = Math.max(valorPagar - totalPagado, 0);
    const hayEfectivo = pagos.some(p => p.nombre.toLowerCase() === 'efectivo');
    const cambio = hayEfectivo ? Math.max(totalPagado - valorPagar, 0) : 0;

    const elegir = (c) => {setUltimo(c); setCliente(c);}
    const quitar = () => setCliente(null);

    const [guardado, setGuardado] = useState(false);

    const confirmar = async () => {
        if(guardado) return;
        setGuardado(true);

        try {
            const venta = await window.api.crearVenta({
                clienteId: cliente?.id ?? null,
                items: Object.values(carrito).map(({ id, varianteId, cantidad }) => ({ id, varianteId, cantidad })),
                pago: pagos.map(p => ({id: p.metodoId, monto: p.monto}))
            });

            setVenta(venta);
            setStep(3);

        } catch (e) {

            alert(e.message.replace(/^Error invoking remote method '.*?': (Error: )?/, ''));

        } finally {
            setGuardado(false);
        }
    }


    useEffect(() => {
        window.api.getCustomers().then(data => {
            setClientes(data);
        })
    }, [])
    return (<div>
        <div className="flex justify-center items-start gap-4 p-4">
            <div className="grid grid-cols-[repeat(10,110px)] grid-rows-[repeat(5,95px)] gap-3">

                <div className="relative overflow-hidden flex flex-col col-span-6 row-span-5 border-3 border-gray-800 dark:border-gray-100">
                    {/* CUSTOMERS */}

                    <div className="w-full grid grid-cols-12 gap-1 items-center h-12 bg-gray-900 dark:bg-gray-100">

                        <div className="flex row col-start-6 col-span-7 h-9 justify-center mr-2">
                            <div onClick={() => alert('Holaaaaa')} className={`
                                        h-full flex items-center justify-center w-9 border-2  border-gray-100 dark:border-gray-800 mr-1
                                        text-gray-100 dark:text-gray-800
                                `}>
                                    <MagnifyingGlass size={22}/>
                            </div>

                            <input className="w-full h-full border-2 text-gray-100 dark:text-gray-800 focus:outline-0 border-gray-100 dark:border-gray-800 " type="text" />
                        </div>
                    </div>

                    <div className="flex-1 min-h-0 overflow-y-auto">
                        {clientes.length === 0 ? (
                            <div className="h-full flex items-center justify-center text-gray-500 dark:text-gray-400">
                                <p>No hay clientes registrados</p>
                            </div>
                        ) : (
                            <div className="p-2 flex flex-col gap-2">
                                {clientes.map(c => (
                                    <button key={c.id} onClick={() => elegir(c)}
                                        className="flex items-center gap-3 p-2 text-left bg-gray-900 text-gray-100 dark:bg-gray-100 dark:text-gray-900 hover:brightness-125 transition">
                                        <User size={32} className="shrink-0" />
                                        <div className="min-w-0">
                                            <p className="font-semibold truncate">{c.nombre}</p>
                                            <p className="text-sm opacity-70">{c.tipo_doc} {c.documento}</p>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    <button 
                        onClick={() => {setCliente(CONSUMIDOR)}} 
                        className="w-full grid grid-cols-12 gap-1 h-18
                                    bg-gray-900 dark:bg-gray-100 mt-auto text-gray-100 dark:text-gray-800 items-center
                                      text-left hover:brightness-125 transition
                                ">

                        <div className="col-span-2 flex items-center justify-center">
                            <User size={40} className="shrink-0" />
                        </div>

                        <div className="col-start-3 col-span-9 flex flex-col justify-center">
                            <p className="text-xl font-bold leading-tight">
                                {CONSUMIDOR.nombre}
                            </p>
                            <p className="font-light">
                                {CONSUMIDOR.tipo_doc} {CONSUMIDOR.documento}
                            </p>
                        </div>
                    </button>

                    <div className={`absolute inset-0 flex flex-col items-center justify-center gap-2
                                bg-gray-900 text-gray-100 dark:bg-gray-100 dark:text-gray-900
                                  transition-[clip-path,opacity] duration-500 ease-out
                                  ${cliente
                                        ? 'opacity-100 [clip-path:circle(150%_at_50%_100%)]'
                                        : 'opacity-0 pointer-events-none [clip-path:circle(0%_at_50%_100%)]'}
                            `}>
                        
                        <button onClick={quitar} title="Quitar Cliente" className="absolute top-2 right-2 p-1 ">
                                <X size={20} weight="bold" />
                        </button>

                        <User size={64}/>
                        <p className="text-3xl font-bold">{mostrado?.nombre}</p>
                        <p className="font-light text-lg">{mostrado?.tipo_doc} {mostrado?.documento}</p>
                        
                    </div>
                </div>

                <div className="flex flex-col col-span-4 row-span-4 border-3 border-gray-800 dark:border-gray-100 p-4">
                    {/* PAYMENT */}

                    <button onClick={() => setModalAbierta(true)} className="w-full h-14 bg-gray-900 text-gray-100 dark:bg-gray-100 dark:text-gray-900">
                         {pagos.length === 0 ? 'Añadir forma de Pago' : 'Editar forma de Pago'}
                    </button>

                        <div className="flex-1 overflow-y-auto">
                            {
                                pagos.map( (p) => { return (
                                    <div  key={p.metodoId} className="flex items-center h-20 p-2 m-2 bg-gray-900 text-gray-100 dark:bg-gray-100 dark:text-gray-900 ">
                                        <p className="font-bold">{p.nombre}</p>
                                        <p className="ml-auto">{p.monto}</p>
                                    </div>
                                )})
                            }
                        </div>

                    <div className="p-4 text-sm flex flex-col gap-1 border-t-2 border-gray-800 dark:border-gray-100">
                        <div className="flex justify-between"> <span>Total</span> <b>{valorPagar}</b></div>
                        <div className="flex justify-between"> <span>Faltante</span> <b>{faltante}</b></div>
                        <div className="flex justify-between"> <span>Cambio</span> <b>{cambio}</b></div>
                    </div>

                </div>

                {modalAbierta && (
                        <Modal_Pago
                            metodos={metodos}
                            valorPagar={valorPagar}
                            pagosIniciales={pagos}
                            onGuardar={setPagos}
                            onCerrar={() => setModalAbierta(false)}
                        />
                    )}

                <button onClick={confirmar}  className="flex items-center justify-center w-full col-span-4 row-span-1 border-3
                                                                 text-gray-100 border-gray-900 bg-gray-900
                                                                 dark:text-gray-900  dark:border-gray-100 dark:bg-gray-100
                                                                 hover:bg-gray-800 hover:text-gray-50 hover:dark:bg-gray-300 hover:dark:text-gray-800 transition delay-150
                                                                 ">

                    {/* NEXT */}

                    <FlagPennantIcon size={50} />
                    <span className="font-bold text-2xl">Confirmar venta</span>
                </button>

            </div>
        </div>
    </div>)
}

export default GetPayments;