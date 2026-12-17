import { useState } from "react";
import { useNavigate } from "react-router";
import { CaretLeft, CaretDown, PaintBrush, Info, Storefront, Atom, Database, Cube, ShoppingCart, ChartBar, Table } from "phosphor-react";

import Temas from "../../component/Configuration/Temas";
import Imagen from "../../component/Configuration/Imagen";
import Resolucion from "../../component/Configuration/Resolucion";
import Negocio from "../../component/Configuration/Negocio";
import Alphima from "../../component/Configuration/Alphima";
import Respaldo from "../../component/Configuration/Respaldo";
import ModeloNegocio from "../../component/Configuration/ModeloNegocio";
import Categorias from "../../component/Configuration/Categorias";
import FormasPago from "../../component/Configuration/FormasPago";
import Diagnostico from "../../component/Configuration/Diagnostico";
import Prescriptiva from "../../component/Configuration/Prescriptiva";
import Exportar from "../../component/Configuration/Exportar";

const SECCIONES = [
    { titulo: 'General', items: [
        { id: 'apariencia', label: 'Apariencia', icono: PaintBrush, hijos: [
            { id: 'temas',      label: 'Temas' },
            { id: 'resolucion', label: 'Resolución' },
            { id: 'imagen',     label: 'Imagen' },
        ]}
    ]},
    { titulo: 'Operativo', items: [
        { id: 'ventas', label: 'Ventas', icono: ShoppingCart, hijos: [
            { id: 'categorias', label: 'Categorias' },
            { id: 'formasPago', label: 'Formas de pago' },
        ]}
    ]},
    { titulo: 'Reportes', items: [
        { id: 'analisis', label: 'Análisis', icono: ChartBar, hijos: [
            { id: 'diagnostico',  label: 'Diagnóstico' },
            { id: 'prescriptiva', label: 'Prescriptiva' },
        ]},
        { id: 'exportar', label: 'Exportar a Excel', icono: Table },
    ]},
    { titulo: 'Negocio', items: [
        { id: 'negocio', label: 'Datos del negocio',  icono: Storefront },
        { id: 'modelo', label: 'Modelo de negocio', icono: Cube },
        { id: 'alphima',  label: 'Información', icono: Atom },
        { id: 'respaldo', label: 'Respaldo', icono: Database}
    ]},
];

const PANELES = {
    temas: Temas,
    resolucion: Resolucion,
    imagen: Imagen,
    categorias: Categorias,
    formasPago: FormasPago,
    diagnostico: Diagnostico,
    prescriptiva: Prescriptiva,
    exportar: Exportar,
    negocio: Negocio,
    modelo: ModeloNegocio,
    alphima: Alphima,
    respaldo: Respaldo
};

function Configuration() {
    const [opcion, setOpcion] = useState('temas');          // panel visible (siempre una hoja)
    const [abierto, setAbierto] = useState('apariencia');   // grupo desplegado
    const navigate = useNavigate();

    const pulsar = (item) => {
        if (item.hijos) {
            const abrir = abierto !== item.id;
            setAbierto(abrir ? item.id : null);
            if (abrir) setOpcion(item.hijos[0].id);          // al abrir, muestra el primer subtema
        } else {
            setAbierto(null);                                // cierra los grupos al ir a una opción simple
            setOpcion(item.id);
        }
    };

    const Panel = PANELES[opcion] ?? (() => <p>Próximamente</p>);

    return (
        <div className="min-h-screen flex flex-col">
            <header className="flex items-center gap-2 h-12 px-2 ">
                <button onClick={() => navigate('/')} className="w-10 h-10 flex items-center justify-center hover:bg-gray-200 dark:hover:bg-gray-700 transition">
                    <CaretLeft size={18} />
                </button>
                <h1 className="font-bold">Configuración</h1>
            </header>

            <div className="flex flex-1">
                <nav className="w-56 shrink-0 border-r-2 border-gray-900 dark:border-gray-100 py-3 overflow-y-auto">
                    {SECCIONES.map(s => (
                        <div key={s.titulo} className="mb-4">
                            <h3 className="px-4 py-1 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                {s.titulo}
                            </h3>

                            {s.items.map(item => {
                                const Icono = item.icono;
                                const esGrupo = !!item.hijos;
                                const desplegado = abierto === item.id;
                                // el padre se resalta si es la hoja activa o contiene a la activa
                                const activo = esGrupo
                                    ? item.hijos.some(h => h.id === opcion)
                                    : opcion === item.id;

                                return (
                                    <div key={item.id}>
                                        <button onClick={() => pulsar(item)}
                                            className={`w-full flex items-center gap-3 px-4 py-2 text-left transition
                                                ${activo && !esGrupo
                                                    ? 'bg-gray-900 text-gray-100 dark:bg-gray-100 dark:text-gray-900 font-semibold'
                                                    : 'hover:bg-gray-200 dark:hover:bg-gray-700'}
                                                ${activo && esGrupo ? 'font-semibold' : ''}`}>
                                            <Icono size={20} />
                                            <span className="flex-1">{item.label}</span>
                                            {esGrupo && (
                                                <CaretDown size={14}
                                                    className={`transition-transform duration-200 ${desplegado ? 'rotate-180' : ''}`} />
                                            )}
                                        </button>

                                        {esGrupo && (
                                            <div className={`grid transition-[grid-template-rows] duration-200
                                                            ${desplegado ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
                                                <div className="overflow-hidden">
                                                    {item.hijos.map(h => (
                                                        <button key={h.id} onClick={() => setOpcion(h.id)}
                                                            className={`w-full text-left pl-12 pr-4 py-1.5 text-sm transition
                                                                ${opcion === h.id
                                                                    ? 'bg-gray-900 text-gray-100 dark:bg-gray-100 dark:text-gray-900 font-semibold'
                                                                    : 'hover:bg-gray-200 dark:hover:bg-gray-700'}`}>
                                                            {h.label}
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    ))}
                </nav>

                <main className="flex-1 p-6 overflow-y-auto"><Panel /></main> 
            </div>
        </div>
    );
}
export default Configuration;