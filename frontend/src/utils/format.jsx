export const COP = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 });

export const fechaHora = (s) => s ? new Date(s.replace(' ', 'T') + 'Z').toLocaleString('es-CO') : '—';

export const aUTC = (v) => v ? new Date(v).toISOString().slice(0, 19).replace('T', ' ') : null;

export const msgError = (e) => e.message.replace(/^Error invoking remote method '.*?': (Error: )?/, '');