const digitoOk = (c) => {
    let s = 0;
    for (let i = 0; i < 12; i++) s += Number(c[i]) * (i % 2 ? 3 : 1);
    return (10 - (s % 10)) % 10 === Number(c[12]);
};

export const formatoDe = (c) => (/^\d{13}$/.test(c) && digitoOk(c)) ? 'EAN13' : 'CODE128';