
import { useEffect, useState } from "react";

function GetProducts () {
    const [productos, setProductos] = useState([]);

    useEffect(() => {
    window.api.getProducts().then(data => {
        setProductos(data);
    });
    }, []);

    return (
        <div className="flex justify-center items-start gap-4 p-4">
            
            <div
                className="grid grid-cols-[repeat(10,100px)] grid-rows-[repeat(4,105px)] gap-3"
            >
                <div className="col-span-6 row-span-4 border-3 border-gray-800 dark:border-gray-100">
                    {productos.length === 0 ? (
    <p>No hay productos</p>
) : (
    productos.map(p => (
        <div key={p.id}>{p.nombre}</div>
    ))
)}
                </div>

                <div className="col-span-4 row-span-3 border-3 border-gray-800 dark:border-gray-100">

                </div>

                <div className="col-span-4 row-span-1 border-3 border-gray-800 dark:border-gray-100">

                </div>
            </div>
        </div>
    )
}

export default GetProducts;