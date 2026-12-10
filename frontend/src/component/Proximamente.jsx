import { useNavigate } from "react-router";

function Proximamente({ icono: Icono, titulo, descripcion, funciones = [] }) {
    const navigate = useNavigate();

    return (
        <div className="flex justify-center items-center p-4">
            <div className="w-full max-w-xl border-3 border-gray-800 dark:border-gray-100 text-gray-900 dark:text-gray-100">

                <div className="flex items-center justify-between h-12 px-4 bg-gray-900 text-gray-100 dark:bg-gray-100 dark:text-gray-900">
                    <span className="font-bold">{titulo}</span>
                    <span className="text-xs font-semibold uppercase tracking-wider border-2 border-current px-2 py-0.5">
                        Próximamente
                    </span>
                </div>

                <div className="flex flex-col items-center gap-3 p-8 text-center">
                    {Icono && <Icono size={96} weight="thin" />}
                    <p className="text-2xl font-bold">Estamos trabajando en esto</p>
                    {descripcion && <p className="text-gray-500 dark:text-gray-400">{descripcion}</p>}

                    {funciones.length > 0 && (
                        <div className="mt-3 w-full max-w-sm text-left">
                            <p className="text-sm font-semibold mb-2">Lo que podrás hacer:</p>
                            <ul className="flex flex-col gap-1 text-sm">
                                {funciones.map(f => (
                                    <li key={f} className="flex gap-2">
                                        <span aria-hidden>▸</span>{f}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>

                <button onClick={() => navigate('/')}
                    className="w-full h-12 font-bold border-t-2 border-gray-800 dark:border-gray-100 hover:bg-gray-200 dark:hover:bg-gray-700 transition">
                    Volver al menú
                </button>
            </div>
        </div>
    );
}

export default Proximamente;