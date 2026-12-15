import { QuestionMarkIcon } from "@phosphor-icons/react"; 
import { Cards, MagnifyingGlass } from "phosphor-react";
import { useEffect, useState } from "react";

import Modal_Producto from "./modal/Modal_Producto";

function GetProducts () {
    const [modalAbierta, setModalAbierta] = useState(false);

    

    const [productos, setProductos] = useState([]);
    const [selProd, setSelProd] = useState(null);

    const [vars, setVars] = useState([]);
    useEffect(() => {
        if (selProd?.tiene_variantes) window.api.getVariantes(selProd.id).then(setVars); else setVars([]);
    }, [selProd]);

    const [modal, setModal] = useState({ abierto: false, producto: null });
    const cargar = () => window.api.getProducts().then(setProductos);
    useEffect(() => { cargar(); }, []);

    useEffect(() => {
        window.api.getProducts().then(data => {
            setProductos(data);
        })
    }, [])

    const seleccionarProducto = (p) => {
        setSelProd(p);
    }

    return (
        <div className="flex justify-center items-start gap-4 p-4">
            <div className="grid grid-cols-[repeat(10,100px)] grid-rows-[repeat(5,84px)] gap-3">

                <div className="flex flex-col overflow-hidden col-span-7 row-span-5 border-3 border-gray-800 dark:border-gray-100">
                    <div className="shrink-0 w-full grid grid-cols-12 gap-1 items-center h-12 bg-gray-900 dark:bg-gray-100">

                        <div className="flex row col-start-3 col-span-10 h-9 justify-end mr-2">
                            <div onClick={() => alert('Holaaaaa')} className={`
                                        h-full flex items-center justify-center w-9 border-2  border-gray-100 dark:border-gray-800 mr-1
                                        text-gray-100 dark:text-gray-800
                                `}>
                                    <MagnifyingGlass size={22}/>
                            </div>

                            <input className="w-3/4 h-full border-2 text-gray-100 dark:text-gray-800 focus:outline-0 border-gray-100 dark:border-gray-800 " type="text" />
                        </div>             
                    </div>

                    {productos.length === 0 ?
                        (
                            <div className="flex flex-1 justify-center items-center text-gray-900 dark:text-gray-100">
                                <p className="text-2xl font-semibold">No hay productos</p>
                            </div>
                        )
                        :
                        (
                            <div className="flex-1 min-h-0 overflow-y-auto h-full grid grid-cols-5 gap-2 p-2 content-start">
                                {productos.map(p => 
                                    
                                    <div onClick={() => seleccionarProducto(p)} key={p.id} className="flex flex-col col-span-1 h-40 bg-gray-900 p-2 hover:bg-gray-700 hover:dark:bg-gray-300 dark:bg-gray-100 transition delay-75">
                                        <div className="aspect-square overflow-hidden">
                                            {
                                                p.imagen ? (
                                                    <img src={p.imagen} alt={p.nombre} className="w-full h-full object-cover" />
                                                ) : 
                                                (
                                                    <div className="w-full h-full flex items-center justify-center text-gray-400 dark:text-gray-600">
                                                        <QuestionMarkIcon weight='bold' size={30}  />
                                                    </div>
                                                )
                                            }
                                        </div>

                                        <span className="text-gray-50 dark:text-gray-900">{p.nombre}</span>
                                    </div>
                                )}
                            </div>  
                        )
                    }
                </div>

                <div className="flex flex-col col-span-3 row-span-4 border-3 border-gray-800 dark:border-gray-100">
                    <div className="flex items-center w-full h-10 bg-gray-900 dark:bg-gray-100 p-5">
                        <span className="text-gray-100 dark:text-gray-900 font-bold">Producto Seleccionado</span>
                    </div>

                    <div className="w-full min-h-0 p-2">
                        {
                            selProd !== null && 
                                (
                                    <div className="flex flex-col">
                                        <div><strong>Nombre:</strong> <span>{selProd.nombre}</span></div>
                                        <div><strong>Descripcion:</strong> <span>{selProd.descripcion}</span></div>
                                        <div><strong>Stock:</strong> <span>{selProd.stock}</span></div>
                                        <div><strong>Compra:</strong> <span>{selProd.precio_compra}</span></div>
                                        <div><strong>Venta:</strong> <span>{selProd.precio_venta}</span></div>
                                        <div><strong>Codigo:</strong> <span>{selProd.codigo_barra}</span></div>
                                        <div><strong>Activo:</strong> <span>{selProd.activo === 1 ? 'ACTIVO' : 'INACTIVO'}</span></div>
                                        {vars.length > 0 && (
                                            <div className="mt-2 flex flex-wrap gap-1 text-sm">
                                                {vars.map(v => <span key={v.id} className="px-2 py-0.5 border border-gray-400">{v.talla}{v.color && ` ${v.color}`}: <strong>{v.stock}</strong></span>)}
                                            </div>
                                        )}
                                    </div>
                                )
                        }
                    </div>

                        {
                            selProd !== null && (
                                <button onClick={() => setModal({ abierto: true, producto: selProd })} className="mt-auto h-11 bg-gray-900 text-gray-100 dark:bg-gray-100 dark:text-gray-900 hover:bg-gray-800 hover:dark:bg-gray-200">
                                    <p className="font-bold">Editar Producto</p>
                                </button>
                            )
                        }
                    
                </div>

                <button onClick={() => setModal({ abierto: true, producto: null })}  className="col-span-3 row-span-1 border-3
                                    text-gray-100 border-gray-900 bg-gray-900
                                    dark:text-gray-900  dark:border-gray-100 dark:bg-gray-100
                                    hover:bg-gray-800 hover:text-gray-50 hover:dark:bg-gray-200 hover:dark:text-gray-800 transition delay-150
                                    ">

                    <span>Crear Producto</span>
                </button>
            </div>

            {modal.abierto && <Modal_Producto producto={modal.producto} onGuardar={cargar} onCerrar={() => setModal({ abierto: false, producto: null })} />}
        </div>
    )
}

export default GetProducts;