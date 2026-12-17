const digitoControl = (d12) => {
    let s = 0;
    for (let i = 0; i < 12; i++) s += Number(d12[i]) * (i % 2 === 0 ? 1 : 3);
    return (10 - (s % 10)) % 10;
};

// prefijo 20 = uso interno de la tienda
const ean13 = (n) => {
    const base = '20' + String(n).padStart(10, '0');
    return base + digitoControl(base);
};

module.exports = { ean13 };