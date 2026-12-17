import { aUTC } from "./format";

const iso = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);

export const hoy = () => iso(new Date());
export const haceDias = (n) => iso(new Date(Date.now() - n * 86400000));

export const rangoUTC = (desde, hasta) => ({
    desde: aUTC(new Date(`${desde}T00:00:00`)),
    hasta: aUTC(new Date(`${hasta}T23:59:59`)),
});