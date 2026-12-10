import { useState } from "react";
import { CheckIcon } from "@phosphor-icons/react";
import { useTheme } from "../../hooks/useTheme";
import { PALETAS, leerPaleta, aplicarPaleta, muestra } from "../../utils/paleta";

function Temas() {
    const { isDark, toggleTheme } = useTheme();
    const [actual, setActual] = useState(leerPaleta);

    const elegir = (id) => { aplicarPaleta(id); setActual(id); };

    return (
        <section className="max-w-xl flex flex-col gap-6">
            <h2 className="text-xl font-bold">Temas</h2>

            {/* claro / oscuro */}
            <div className="flex items-center justify-between py-3 border-b border-gray-300 dark:border-gray-700">
                <div>
                    <p className="font-semibold">Modo oscuro</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Cambia entre claro y oscuro</p>
                </div>
                <button onClick={toggleTheme}
                        className="px-4 h-10 font-bold border-2 border-gray-900 dark:border-gray-100">
                    {isDark ? 'Oscuro' : 'Claro'}
                </button>
            </div>

            {/* cuadro cromático */}
            <div>
                <p className="font-semibold mb-3">Paleta de colores</p>
                <div className="grid grid-cols-3 gap-3">
                    {PALETAS.map(p => {
                        const activa = actual === p.id;
                        return (
                            <button key={p.id} onClick={() => elegir(p.id)} title={p.nombre}
                                className={`relative text-left border-3 transition
                                    ${activa
                                        ? 'border-gray-900 dark:border-gray-100'
                                        : 'border-gray-300 dark:border-gray-700 hover:border-gray-500'}`}>

                                <div className="flex h-16">
                                    {muestra(p).map((c, i) => (
                                        <div key={i} className="flex-1" style={{ background: c }} />
                                    ))}
                                </div>

                                <p className="px-2 py-1.5 text-sm font-semibold">{p.nombre}</p>

                                {activa && (
                                    <span className="absolute top-1 right-1 flex items-center justify-center w-6 h-6 bg-gray-900 text-gray-100 dark:bg-gray-100 dark:text-gray-900">
                                        <CheckIcon size={14} weight="bold" />
                                    </span>
                                )}
                            </button>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}

export default Temas;