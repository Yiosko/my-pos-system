import { useState } from "react";
import { MagnifyingGlass } from "phosphor-react";
import Crear_Cliente from "./modal/Crear_Cliente";

import { usePaginado } from "../../hooks/usePaginado";
import Paginador from "../Paginador";
import Modal_Busqueda from "../Modal_Busqueda";

const listarClientes = (o) => window.api.getCustomersPage(o);

function GetCustomers () {
    const [modal, setModal] = useState({ abierto: false, cliente: null });
    const [selecCustomer, setSelecCustomer] = useState(null);
    const [buscando, setBuscando] = useState(false);

    const { filas: customers, pagina, paginas, total, setPagina, texto, setTexto, recargar } =
        usePaginado(listarClientes, 5);

    return (
        <div className="flex justify-center items-start gap-4 p-4">
            <div className="grid grid-cols-[repeat(10,100px)] grid-rows-[repeat(5,84px)] gap-3">

                <div className="flex flex-col overflow-hidden col-span-7 row-span-5 border-3 border-gray-800 dark:border-gray-100">

                    <div className="shrink-0 w-full grid grid-cols-12 gap-1 items-center h-12 bg-gray-900 dark:bg-gray-100">
                        <div className="flex row col-start-3 col-span-10 h-9 justify-end mr-2">
                            <div onClick={() => setBuscando(true)} title="Búsqueda avanzada"
                                 className="h-full flex items-center justify-center w-9 border-2 border-gray-100 dark:border-gray-800 mr-1
                                            text-gray-100 dark:text-gray-800 cursor-pointer">
                                <MagnifyingGlass size={22}/>
                            </div>

                            <input value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Filtrar clientes..."
                                   className="w-3/4 h-full px-2 border-2 text-gray-100 dark:text-gray-800 placeholder:text-gray-400 focus:outline-0 border-gray-100 dark:border-gray-800"
                                   type="text" />
                        </div>
                    </div>

                    {/* lista */}
                    {customers.length === 0 ? (
                        <div className="flex flex-1 justify-center items-center text-gray-900 dark:text-gray-100">
                            <p className="text-2xl font-semibold">{texto ? 'Sin resultados' : 'No hay clientes registrados'}</p>
                        </div>
                    ) : (
                        <div className="flex-1 min-h-0 overflow-y-auto gap-2 p-2 content-start">
                            {customers.map(c => (
                                <div key={c.id}
                                    onClick={() => setSelecCustomer(c)}
                                    className="flex flex-col h-15 bg-gray-900 p-2 mb-2 cursor-pointer hover:bg-gray-700 hover:dark:bg-gray-300 dark:bg-gray-100 transition delay-75 text-gray-100 dark:text-gray-900">
                                    <span className="font-semibold truncate">{c.nombre}</span>
                                    <span className="text-sm opacity-70">{c.tipo_doc} {c.documento}</span>
                                </div>
                            ))}
                        </div>
                    )}

                    <Paginador pagina={pagina} paginas={paginas} total={total} onCambiar={setPagina} etiqueta="clientes" />
                </div>

                <div className="flex flex-col col-span-3 row-span-4 border-3 border-gray-800 dark:border-gray-100">
                    <div className="flex items-center w-full h-10 bg-gray-900 dark:bg-gray-100 p-5">
                        <span className="text-gray-100 dark:text-gray-900 font-bold">Cliente Seleccionado</span>
                    </div>

                    <div className="w-full min-h-0 p-2">
                        {selecCustomer !== null && (
                            <div className="flex flex-col">
                                <div><strong>Nombre:</strong> <span>{selecCustomer.nombre}</span></div>
                                <div><strong>Tipo doc.:</strong> <span>{selecCustomer.tipo_doc}</span></div>
                                <div><strong>Documento:</strong> <span>{selecCustomer.documento}</span></div>
                                <div><strong>Telefono:</strong> <span>{selecCustomer.telefono}</span></div>
                                <div><strong>Email:</strong> <span>{selecCustomer.email}</span></div>
                            </div>
                        )}
                    </div>

                    {selecCustomer !== null && (
                        <button onClick={() => setModal({ abierto: true, cliente: selecCustomer })}
                                className="mt-auto h-11 bg-gray-900 text-gray-100 dark:bg-gray-100 dark:text-gray-900 hover:bg-gray-800 hover:dark:bg-gray-200">
                            Editar Cliente
                        </button>
                    )}
                </div>

                <button onClick={() => setModal({ abierto: true, cliente: null })}
                        className="col-span-3 row-span-1 border-3
                                   text-gray-100 border-gray-900 bg-gray-900
                                   dark:text-gray-900 dark:border-gray-100 dark:bg-gray-100
                                   hover:bg-gray-800 hover:text-gray-50 hover:dark:bg-gray-200 hover:dark:text-gray-800 transition delay-150">
                    <span>Crear Cliente</span>
                </button>
            </div>

            {modal.abierto && (
                <Crear_Cliente
                    cliente={modal.cliente}
                    onGuardar={(res) => { if (res?.id) setSelecCustomer(res); recargar(); }}
                    onCerrar={() => setModal({ abierto: false, cliente: null })}
                />
            )}

            {buscando && (
                <Modal_Busqueda
                    titulo="Buscar cliente"
                    placeholder="Nombre, documento, teléfono o correo"
                    fetcher={listarClientes}
                    textoInicial={texto}
                    onElegir={setSelecCustomer}
                    onCerrar={() => setBuscando(false)}
                    renderFila={(c) => (<>
                        <span className="flex-1 font-semibold truncate">{c.nombre}</span>
                        <span className="text-sm">{c.tipo_doc} {c.documento}</span>
                    </>)}
                />
            )}
        </div>
    )
}

export default GetCustomers;