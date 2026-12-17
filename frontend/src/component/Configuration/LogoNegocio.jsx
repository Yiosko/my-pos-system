import { useRef, useState } from "react";
import { procesarLogo } from "../../utils/logo";

const boton = "px-4 h-10 font-bold border-2 border-gray-900 dark:border-gray-100 hover:bg-gray-200 dark:hover:bg-gray-700 transition";

function LogoNegocio({ valor, onChange }) {
    const [archivo, setArchivo] = useState(null);
    const [ajuste, setAjuste] = useState(0);
    const [tramado, setTramado] = useState(false);
    const ref = useRef(null);

    const aplicar = async (f, a, t) => {
        try { onChange(await procesarLogo(f, { ajuste: a, tramado: t })); }
        catch { alert('No se pudo leer la imagen. Usa PNG, JPG o WebP.'); }
    };

    const elegir = (e) => {
        const f = e.target.files[0];
        e.target.value = '';
        if (!f) return;
        setArchivo(f); setAjuste(0);
        aplicar(f, 0, tramado);
    };

    return (
        <div className="col-span-2 flex flex-col gap-3 p-3 border-2 border-gray-300 dark:border-gray-700">
            <p className="text-sm font-semibold">Logo (sale en blanco y negro en facturas y etiquetas)</p>

            <div className="flex gap-4 items-start">
                <div className="w-40 h-28 flex items-center justify-center bg-white border border-gray-400">
                    {valor ? <img src={valor} alt="Logo" className="max-w-full max-h-full" /> : <span className="text-xs text-gray-500">Sin logo</span>}
                </div>

                <div className="flex flex-col gap-2">
                    <div className="flex gap-2">
                        <button type="button" className={boton} onClick={() => ref.current.click()}>Elegir imagen</button>
                        {valor && <button type="button" className="px-4 h-10 font-bold border-2 border-red-600 text-red-600" onClick={() => { onChange(''); setArchivo(null); }}>Quitar</button>}
                    </div>
                    {archivo && (
                        <>
                            <label className="text-sm flex flex-col">
                                Más oscuro ↔ más claro
                                <input type="range" min="-100" max="100" value={ajuste}
                                       onChange={(e) => { const a = Number(e.target.value); setAjuste(a); aplicar(archivo, a, tramado); }} />
                            </label>
                            <label className="text-sm flex items-center gap-2">
                                <input type="checkbox" checked={tramado}
                                       onChange={(e) => { setTramado(e.target.checked); aplicar(archivo, ajuste, e.target.checked); }} />
                                Suavizado con puntos (para fotos o degradados)
                            </label>
                        </>
                    )}
                    <input ref={ref} type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={elegir} />
                </div>
            </div>
        </div>
    );
}
export default LogoNegocio;