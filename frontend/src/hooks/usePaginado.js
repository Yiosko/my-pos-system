import { useCallback, useEffect, useRef, useState } from "react";

export function usePaginado(fetcher, porPagina = 10, textoInicial = '') {
    const [texto, setTexto] = useState(textoInicial);     // lo que escribe la persona
    const [q, setQ] = useState(textoInicial);             // lo que se consulta (con retraso)
    const [pagina, setPagina] = useState(1);
    const [datos, setDatos] = useState({ filas: [], total: 0, paginas: 1 });
    const [cargando, setCargando] = useState(true);
    const [version, setVersion] = useState(0);

    const f = useRef(fetcher);
    useEffect(() => { f.current = fetcher; });

    // espera 250 ms tras dejar de escribir; al cambiar la búsqueda vuelve a la página 1
    useEffect(() => {
        const t = setTimeout(() => { setQ(texto); setPagina(1); }, 250);
        return () => clearTimeout(t);
    }, [texto]);

    useEffect(() => {
        let vigente = true;
        setCargando(true);
        f.current({ q, pagina, porPagina }).then(d => {
            if (!vigente) return;
            setDatos(d);
            setCargando(false);
            if (d.pagina !== pagina) setPagina(d.pagina);
        });
        return () => { vigente = false; };
    }, [q, pagina, porPagina, version]);

    const recargar = useCallback(() => setVersion(v => v + 1), []);

    return { ...datos, q, texto, setTexto, pagina, setPagina, recargar, cargando };
}