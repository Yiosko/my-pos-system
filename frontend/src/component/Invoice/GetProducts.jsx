
import { BasketIcon,  QuestionMarkIcon } from "@phosphor-icons/react";
import { Cards, MagnifyingGlass, Rows, ShoppingBag,  SmileyXEyes } from "phosphor-react";
import { useEffect, useState, useRef } from "react";

import { usePaginado } from "../../hooks/usePaginado";
import Paginador from "../Paginador";
import Modal_Busqueda from "../Modal_Busqueda";
import { useEscaner } from "../../context/EscanerContext";
import Modal_Cantidad from "./modal/Modal_Cantidad";
import { permiteDecimales, fmtCantidad, etiquetaUnidad, r2, r3 } from "../../utils/unidades";

import Modal_Variante from "./modal/Modal_Variante";
import { etiquetaVariante } from "../../utils/tallas";

const listarProductos = (o) => window.api.getProductsPage(o);

const COP = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 });

function GetProducts ({valorPagar, carrito, agregarProducto, eliminarProducto, setStep}) {
    const [peso, setPeso] = useState(null);
    const [talla, setTalla] = useState(null);
    const enCarritoDe = (p, v) => carrito[`ped_${v?.id ?? p.id}`]?.cantidad ?? 0;
    const enCarrito = (p) => carrito[`ped_${p.id}`]?.cantidad ?? 0;

    const [ordenar, setOrdenar] = useState('list');
    const [buscando, setBuscando] = useState(false);
    const { filas: productos, pagina, paginas, total, setPagina, texto, setTexto } = usePaginado(listarProductos, ordenar === 'list' ? 4 : 8);

    const { cola, vaciar, informarPaso, mostrar } = useEscaner();
    useEffect(() => { informarPaso(1); return () => informarPaso(0); }, [informarPaso]);

    const elegirProducto = (p, v = p.variante ?? null) => {
        if (p.tiene_variantes && !v) return setTalla(p);
        if (!v && permiteDecimales(p.unidad_medida)) return setPeso(p);
        if (enCarritoDe(p, v) + 1 > (v ?? p).stock)
            return mostrar(false, `${p.nombre}${v ? ` (${etiquetaVariante(v)})` : ''}: sin stock suficiente`);
        agregarProducto(p, 1, v);
    };

    const ultimaCola = useRef(null);
    useEffect(() => {
        if (cola.length === 0 || cola === ultimaCola.current) return;
        ultimaCola.current = cola;
        vaciar();

        const sumas = {};
        for (const p of cola) {
            const v = p.variante ?? null;
            if (p.tiene_variantes && !v) { setTalla(p); mostrar(true, `${p.nombre}: elige la talla`); break; }
            if (permiteDecimales(p.unidad_medida)) { setPeso(p); mostrar(true, `${p.nombre}: indica la cantidad`); break; }   // solo si tienes venta por peso

            const k = `ped_${v?.id ?? p.id}`;
            const yaHay = (carrito[k]?.cantidad ?? 0) + (sumas[k] ?? 0);
            if (yaHay + 1 > (v ?? p).stock) { mostrar(false, `${p.nombre}: sin stock suficiente`); continue; }
            sumas[k] = (sumas[k] ?? 0) + 1;
            agregarProducto(p, 1, v);
            mostrar(true, `${p.nombre}${v ? ` · ${etiquetaVariante(v)}` : ''} agregado`);
        }
    }, [cola]);

    return (
        <div className="flex justify-center items-start gap-4 p-4">
            
            <div className="grid grid-cols-[repeat(10,100px)] grid-rows-[repeat(4,105px)] gap-3">

                <div className="flex flex-col overflow-hidden col-span-6 row-span-4 border-3 border-gray-800 dark:border-gray-100">

                    {/* barra superior */}
                    <div className="shrink-0 w-full grid grid-cols-12 gap-1 items-center h-12 bg-gray-900 dark:bg-gray-100">

                        <div className="col-span-2 flex row justify-evenly h-9">
                            <button onClick={() => setOrdenar('cards')} className={
                                        `h-full flex items-center
                                         justify-center w-9 border-2 border-gray-100 dark:border-gray-800
                                       hover:bg-gray-50 hover:text-gray-800 hover:dark:bg-gray-800
                                       hover:dark:text-gray-100 transition delay-100 ${ ordenar == 'cards' ? 'bg-gray-50 text-gray-800 dark:bg-gray-800 dark:text-gray-100' : 'text-gray-100 dark:text-gray-800'}`}>
                                <Cards weight="fill" size={22} />
                            </button>
                            

                            <button onClick={() => setOrdenar('list')} className={`h-full flex items-center 
                                                justify-center w-9 border-2 border-gray-100 dark:border-gray-800
                                              hover:bg-gray-50 hover:text-gray-800 hover:dark:bg-gray-800 
                                              hover:dark:text-gray-100 transition delay-100 ${ ordenar == 'list' ? 'bg-gray-50 text-gray-800 dark:bg-gray-800 dark:text-gray-100' : 'text-gray-100 dark:text-gray-800'}`}>
                                <Rows weight="fill" size={22} />
                            </button>
                        </div>

                        <div className="flex row col-span-10 h-9 justify-end mr-2">
                            <div className="flex row col-span-10 h-9 justify-end mr-2">
                                <div onClick={() => setBuscando(true)} title="Búsqueda avanzada" className="
                                            h-full flex items-center justify-center w-9 border-2 border-gray-100 dark:border-gray-800 mr-1
                                            text-gray-100 dark:text-gray-800 cursor-pointer">
                                    <MagnifyingGlass size={22} />
                                </div>

                                <input value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Filtrar..."
                                    className="w-3/4 h-full px-2 border-2 text-gray-100 dark:text-gray-800 placeholder:text-gray-400 focus:outline-0 border-gray-100 dark:border-gray-800"
                                    type="text" />
                            </div>
                        </div>
                    </div>

                    {/* lista */}
                    <div className={`flex-1 min-h-0 overflow-y-auto content-start grid gap-3 p-3 ${ordenar == 'list' ? 'grid-cols-1' : 'grid-cols-4'}`}>
                        {productos.length === 0 ? (<div className="flex flex-col items-center justify-center gap-2 text-gray-500 dark:text-gray-400">
                            <p className="text-2xl font-semibold">No hay productos</p>
                            <SmileyXEyes weight="thin" size={50}/>
                        </div>) : (
                            productos.map(p => (

                                <div key={p.id} onClick={() => elegirProducto(p)} className={`flex p-1 bg-gray-800 dark:bg-gray-100
                                    overflow-hidden
                                    transition-all duration-200
                                    hover:shadow-lg
                                    hover:-translate-y-1 ${
                                    ordenar == 'list' ?
                                        'flex-row h-16' :
                                        'flex-col h-34'}`
                                    }>

                                    <div className="aspect-square overflow-hidden">
                                        {
                                            p.imagen ? (
                                                <img src={p.imagen} alt={p.nombre} className="w-full h-full object-cover" />
                                            ) : 
                                            (
                                                <div className="w-full h-full flex items-center justify-center text-gray-400">
                                                    <QuestionMarkIcon weight='bold' size={50}  />
                                                </div>
                                            )
                                        }
                                    </div>

                                    <div className="flex flex-col ml-3">
                                        <p className="text-lg font-medium truncate text-gray-100 dark:text-gray-800">
                                            {p.nombre}
                                        </p>

                                        <p className="text-sm font-bold truncate text-gray-100 dark:text-gray-700">
                                            {p.precio_venta ? p.precio_venta : '0.00'}{etiquetaUnidad(p.unidad_medida) && ` / ${etiquetaUnidad(p.unidad_medida)}`}
                                        </p>
                                    </div>

                                    <div className="ml-auto flex items-end px-2 py-1 text-sm font-semibold text-gray-100 dark:text-gray-800">
                                        {fmtCantidad(p.stock)} {etiquetaUnidad(p.unidad_medida)}
                                    </div>

                                </div>
                            ))
                        )}
                    </div>

                    {/* paginador al final de la caja */}
                    <Paginador pagina={pagina} paginas={paginas} total={total} onCambiar={setPagina} etiqueta="productos" />
                </div>
                <div className="col-span-4 row-span-3 border-3 border-gray-800 dark:border-gray-100 flex flex-col">
                    
                    <div className="flex-1 overflow-y-auto p-2">
                        {Object.keys(carrito).length === 0 ? 
                            (
                                <div className="h-full flex flex-col items-center justify-center text-gray-500 dark:text-gray-400">
                                    <BasketIcon size={45} weight="thin" />
                                    <p className="text-lg font-semibold">
                                        El carrito está vacío
                                    </p>
                                </div>
                            ) 

                            :

                            (
                                Object.entries(carrito).map(([idPro, producto]) => {
                                    return(
                                        <div className="grid grid-cols-[48px_1fr_auto] 
                                        gap-2 items-center p-2 border-b border-gray-300 dark:border-gray-700" key={idPro}>

                                            <div className="h-12 w-12 overflow-hidden">
                                                {producto.img ? 
                                                    (
                                                        <img src={producto.img}
                                                         alt={producto.nombre} className="w-full h-full object-cover"/>
                                                    ) 
                                                    :
                                                    (
                                                        <div className="w-full h-full flex items-center justify-center">
                                                            <QuestionMarkIcon size={28} />
                                                        </div>
                                                    )
                                                }
                                            </div>

                                            <div className="min-w-0">
                                                    <p className="font-semibold truncate">
                                                        {producto.nombre}
                                                    </p>
                                                    {producto.detalle && <p className="text-xs font-semibold">{producto.detalle}</p>}

                                                    <p className="text-sm text-gray-500">
                                                        ${Number(producto.precio).toFixed(2)}
                                                        {" "}x {fmtCantidad(producto.cantidad)} {etiquetaUnidad(producto.unidad)}
                                                    </p>

                                                    <p className="font-bold">
                                                        ${r2(producto.precio * producto.cantidad).toFixed(2)}
                                                    </p>
                                            </div>

                                            <button
                                                onClick={() => eliminarProducto(idPro)}
                                                className="px-2 py-1 text-red-500 hover:bg-red-100 rounded"
                                                title="Eliminar producto">
                                                ✕
                                            </button>
                                        </div> 
                                    )
                                })
                            )
                        }
                    </div>

                    {/* CASH */}
                    <div className="w-full grid grid-cols-12 gap-1 items-center h-12 bg-gray-900 dark:bg-gray-100 mt-auto">
                        <p className="col-span-11 w-full text-2xl font-bold text-gray-100 dark:text-gray-800 ml-2">
                            ${valorPagar.toFixed(2)}
                        </p>
                    </div>

                </div>

                <button onClick={() => {setStep(2)}} className="flex items-center justify-center w-full col-span-4 row-span-1 border-3 
                                                                text-gray-100 border-gray-900 bg-gray-900
                                                                dark:text-gray-100  dark:border-gray-100 
                                                                hover:bg-gray-800 hover:text-gray-50 hover:dark:bg-gray-100 hover:dark:text-gray-800 transition delay-150
                                                            ">
                    <ShoppingBag size={80} />
                    <span className="font-bold text-2xl">Continuar al pago</span>
                </button>
            </div>

            {buscando && (
                <Modal_Busqueda
                    titulo="Buscar producto"
                    placeholder="Nombre, código de barras o categoría"
                    fetcher={listarProductos}
                    cerrarAlElegir={false}               // el cajero puede agregar varios seguidos
                    onElegir={(p) => p.stock > 0 && elegirProducto(p)}
                    onCerrar={() => setBuscando(false)}
                    renderFila={(p) => (<>
                        <span className="flex-1 font-semibold truncate">{p.nombre}</span>
                        <span className="text-sm">{p.stock > 0 ? `${COP.format(p.precio_venta)} · stock ${p.stock}` : 'Agotado'}</span>
                    </>)}
                    textoInicial={texto}
                />
            )}

            {peso && (
                <Modal_Cantidad producto={peso} disponible={r3(peso.stock - enCarrito(peso))}
                    onAceptar={(c) => agregarProducto(peso, c)} onCerrar={() => setPeso(null)} />
            )}

            {talla && (
                <Modal_Variante producto={talla}
                    enCarrito={(v) => carrito[`ped_${v.id}`]?.cantidad ?? 0}
                    onElegir={(v) => agregarProducto(talla, 1, v)}
                    onCerrar={() => setTalla(null)} />
            )}
        </div>
    )
}

export default GetProducts;