import { useEffect, useState } from "react";
import { useTheme } from "../../hooks/useTheme";
import Footer from "../../component/Footer";
import HeaderS from "../../component/Standar/HeaderS";
import SetShift from "../../component/CashRegister/SetShift";
import GetShift from "../../component/CashRegister/GetShift";

import { useLocation } from "react-router";

function Sales() {
    const aviso = useLocation().state?.aviso;

    const { isDark, toggleTheme } = useTheme();
    const [turno, setTurno] = useState(undefined);   // undefined = cargando · null = sin turno
    const [vista, setVista] = useState('actual');

    const cargar = () => window.api.getTurno().then(setTurno);
    useEffect(() => { cargar(); }, []);

    return (
        <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-gray-900 transition-colors duration-200">
            <HeaderS isDark={isDark} toggleTheme={toggleTheme} />
            <main className="flex-1 bg-gray-100 dark:bg-gray-800 content-center transition-colors duration-200">
                {vista === 'actual'
                    ? <SetShift turno={turno} recargar={cargar} verHistorial={() => setVista('historial')} aviso={aviso} />
                    : <GetShift volver={() => setVista('actual')} />}
            </main>
            <Footer />
        </div>
    );
}
export default Sales;