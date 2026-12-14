import { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router";

function RequiereBienvenida() {
    const [pendiente, setPendiente] = useState(null);
    useEffect(() => { window.api.bienvenidaPendiente().then(setPendiente); }, []);

    if (pendiente === null) return null;
    return pendiente ? <Navigate to="/bienvenida" replace /> : <Outlet />;
}
export default RequiereBienvenida;