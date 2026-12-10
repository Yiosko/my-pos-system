import { BarcodeIcon } from "@phosphor-icons/react";
import { useTheme } from "../../hooks/useTheme";
import Footer from "../../component/Footer";
import HeaderS from "../../component/Standar/HeaderS";
import Proximamente from "../../component/Proximamente";

function IncludeBarCode() {
    const { isDark, toggleTheme } = useTheme();
    return (
        <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-gray-900 transition-colors duration-200">
            <HeaderS isDark={isDark} toggleTheme={toggleTheme} />
            <main className="flex-1 bg-gray-100 dark:bg-gray-800 content-center transition-colors duration-200">
                <Proximamente
                    icono={BarcodeIcon}
                    titulo="Celular como lector"
                    descripcion="Usa tu celular como lector de código de barras, sin necesidad de comprar uno."
                    funciones={[
                        'Escanear con la cámara del celular',
                        'Conectar el celular al punto de venta por la red Wi-Fi',
                        'Ver los productos aparecer al instante en la venta',
                        'Sin instalar nada en el celular',
                    ]}
                />
            </main>
            <Footer />
        </div>
    );
}

export default IncludeBarCode;