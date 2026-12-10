import { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router";

function RequiereTurno() {
    const [estado, setEstado] = useState('cargando');   // cargando | abierto | cerrado

    useEffect(() => {
        window.api.getTurno()
            .then(t => setEstado(t ? 'abierto' : 'cerrado'))
            .catch(() => setEstado('cerrado'));
    }, []);

    if (estado === 'cargando') return null;             // evita parpadeo de pantalla

    if (estado === 'cerrado')
        return <Navigate to="/cash-register" replace
                         state={{ aviso: 'Abre un turno para poder vender o registrar códigos de barras.' }} />;

    return <Outlet />;                                   // muestra la ruta hija
}

export default RequiereTurno;