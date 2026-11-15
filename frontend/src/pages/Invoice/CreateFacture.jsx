import { useTheme } from "../../hooks/useTheme";
import Footer from "../../component/Footer";
import HeaderS from "../../component/Standar/HeaderS";

import GetProducts from "../../component/Invoice/GetProducts";
import GetPayments from "../../component/Invoice/GetPayments";
import Invoice from "../../component/Invoice/Invoice";
import Stepper from "../../component/Invoice/Stepper";

import { useState } from "react";

function CreateFacture () {
    const { isDark, toggleTheme } = useTheme()
    const [ step, setStep] = useState(1);
    const [ carrito, setCarrito] = useState({});

    const CONSUMIDOR_FINAL = { id: null, nombre: 'Consumidor Final', documento: '222222222222', tipo_doc: 'CC' };
    const [cliente, setCliente] = useState(null);
    const [pagos, setPagos] = useState([]);

    const valorPagar = Object.values(carrito).reduce((acc, p) => acc + Number(p.precio || 0) * p.cantidad, 0);

    const [venta, setVenta] = useState(null);

    const totalPagado = pagos.reduce((a, p) => a + p.monto, 0);
    const pagoCompleto = valorPagar > 0 && totalPagado >= valorPagar;

    const nuVenta = () => {
        setStep(1); setCarrito({}); setCliente(null); setPagos([]); setVenta(null);
    }

    

    const agregarProducto = (prod) => {
        const idPro = `ped_${prod.id}`;
    
        setCarrito((prev) => {
            const productoExistente = prev[idPro];
    
                return {
                    ...prev,
                    [idPro]: {
                        id: prod.id,
                        nombre: prod.nombre,
                        img: prod.imagen,
                        precio: prod.precio_venta,
                        cantidad: productoExistente 
                            ? productoExistente.cantidad + 1
                            : 1
                    }
                }
        })
    }
    
    const eliminarProducto = (productIn) => {
        const producto = carrito[productIn]
    
        if(!producto) return;
    
        setCarrito(
            (prev) => {
                const nuevoPedido = {...prev}
                delete nuevoPedido[productIn];
                return nuevoPedido;
            }
        )
    }

    return (
        <>
        <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-gray-900 transition-colors duration-200">
            <HeaderS isDark={isDark} toggleTheme={toggleTheme}  />
                <main className="flex-1 bg-gray-100 dark:bg-gray-800 content-center transition-colors duration-200">

                <Stepper step={step} setStep={setStep} />

                {
                    step === 1 && <GetProducts 
                        valorPagar= {valorPagar}
                        carrito={carrito}
                        agregarProducto={agregarProducto}
                        eliminarProducto={eliminarProducto}
                        setStep={setStep}
                    />
                }

                {
                    step === 2 && <GetPayments
                        CONSUMIDOR={CONSUMIDOR_FINAL}
                        cliente={cliente}
                        pagos={pagos}
                        setPagos={setPagos}
                        setCliente={setCliente}
                        valorPagar={valorPagar}
                        setStep={setStep}
                        carrito={carrito}
                        setVenta={setVenta}
                        pagoCompleto={pagoCompleto}
                    />
                }

                {
                    step === 3 && <Invoice
                        venta={venta}
                        nuVenta={nuVenta}
                     />
                }
                

                </main>
            <Footer />
        </div>
        </>
    )
}

export default CreateFacture;