import { useRef, useState } from "react";
import {
    REF, TILES, ZONA_SEGURA,
    descargarPlantilla, procesarImagen,
    leerFondo, guardarFondo, leerOpacidad, guardarOpacidad
} from "../../utils/mosaico";

const ESC = 0.25;
const boton = "px-4 h-10 font-bold border-2 border-gray-900 dark:border-gray-100 hover:bg-gray-200 dark:hover:bg-gray-700 transition";

function Imagen() {
    const [fondo, setFondo] = useState(leerFondo);
    const [opacidad, setOpacidad] = useState(leerOpacidad);
    const inputRef = useRef(null);

    const elegir = async (e) => {
        const file = e.target.files[0];
        e.target.value = '';
        if (!file) return;
        try {
            const data = await procesarImagen(file);
            if (!guardarFondo(data)) return alert('No se pudo guardar la imagen (muy pesada)');
            setFondo(data);
        } catch (err) { alert(err.message); }
    };

    const quitar = () => { guardarFondo(null); setFondo(null); };

    const cambiarOpacidad = (e) => {
        const v = Number(e.target.value) / 100;
        setOpacidad(v);
        guardarOpacidad(v);
    };

    return (
        <section className="max-w-xl flex flex-col gap-5">
            <h2 className="text-xl font-bold">Imagen</h2>

            {/* vista previa */}
            <div className="relative overflow-hidden border-2 border-gray-900 dark:border-gray-100 bg-gray-100 dark:bg-gray-800"
                 style={{ width: REF.w * ESC, height: REF.h * ESC }}>

                {fondo && (
                    <div className="absolute inset-0"
                         style={{ backgroundImage: `url(${fondo})`, backgroundSize: 'cover', backgroundPosition: 'center', opacity: opacidad }} />
                )}

                <div className="absolute border border-dashed border-sky-500"
                     style={{ left: ZONA_SEGURA.x * ESC, top: ZONA_SEGURA.y * ESC, width: ZONA_SEGURA.w * ESC, height: ZONA_SEGURA.h * ESC }} />

                {TILES.map(t => (
                    <div key={t.n} title={t.n}
                         className="absolute flex items-center justify-center text-[9px] font-semibold border-2 border-gray-800 dark:border-gray-100 text-gray-800 dark:text-gray-100"
                         style={{ left: t.x * ESC, top: t.y * ESC, width: t.w * ESC, height: t.h * ESC }}>
                        {t.w * ESC > 60 && t.n}
                    </div>
                ))}
            </div>

            <label className="flex flex-col gap-1 text-sm font-semibold">
                Transparencia de la imagen: {Math.round(opacidad * 100)} %
                <input type="range" min="10" max="100" step="5"
                       value={Math.round(opacidad * 100)}
                       onChange={cambiarOpacidad}
                       disabled={!fondo}
                       className="w-full disabled:opacity-40" />
            </label>

            <div className="flex flex-wrap gap-3">
                <button onClick={descargarPlantilla} className={boton}>Descargar plantilla</button>
                <button onClick={() => inputRef.current.click()} className={boton}>Elegir imagen</button>
                {fondo && (
                    <button onClick={quitar} className="px-4 h-10 font-bold border-2 border-red-600 text-red-600 hover:bg-red-600 hover:text-white transition">
                        Quitar imagen
                    </button>
                )}
                <input ref={inputRef} type="file" accept="image/*" onChange={elegir} className="hidden" />
            </div>
        </section>
    );
}

export default Imagen;