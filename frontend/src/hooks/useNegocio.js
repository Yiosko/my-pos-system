import { useConfig } from "./useConfigEmpresa";

export function useNegocio() {
    const c = useConfig();
    return {
        cargado: !!c,
        modelo: c?.modelo_negocio ?? 'general',
        usaVariantes: c?.usa_variantes === '1',
        vendePorPeso: c?.vende_por_peso === '1',
        usaPaquetes:  c?.usa_paquetes === '1',
    };
}