import { useTheme } from "../../hooks/useTheme";

function Temas() {
    const { isDark, toggleTheme } = useTheme();
    return (
        <section className="max-w-xl flex flex-col gap-4">
            <h2 className="text-xl font-bold">Apariencia</h2>
            <div className="flex items-center justify-between py-3 border-b border-gray-300 dark:border-gray-700">
                <div>
                    <p className="font-semibold">Tema oscuro</p>
                    <p className="text-sm text-gray-500">Cambia entre claro y oscuro</p>
                </div>
                <button onClick={toggleTheme} className="px-4 h-10 font-bold border-2 border-gray-900 dark:border-gray-100">
                    {isDark ? 'Oscuro' : 'Claro'}
                </button>
            </div>
        </section>
    );
}

export default Temas;