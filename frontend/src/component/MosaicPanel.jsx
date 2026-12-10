import { useEffect, useState } from "react";
import {
    ShoppingCart, CashRegister, ClipboardTextIcon, InvoiceIcon,
    AddressBookTabsIcon, BarcodeIcon, LockIcon
} from "@phosphor-icons/react";

import { leerFondo } from "../utils/mosaico";
import { Link } from "react-router";

const AVISO = 'Abre un turno para poder vender o registrar códigos de barras.';

const base   = "relative border-3 text-gray-700 dark:text-gray-100 border-gray-800 dark:border-gray-100 transition delay-150";
const normal = "hover:bg-gray-800 hover:text-gray-50 hover:dark:bg-gray-100 hover:dark:text-gray-800";
const rayas  = "bg-[repeating-linear-gradient(45deg,transparent,transparent_8px,rgba(128,128,128,0.18)_8px,rgba(128,128,128,0.18)_16px)]";

function Tile({ to, className = '', bloqueado = false, children }) {
    if (bloqueado) {
        return (
            <Link to="/cash-register" state={{ aviso: AVISO }} title="Requiere un turno abierto"
                  className={`${base} ${className} opacity-45 grayscale cursor-not-allowed ${rayas}`}>
                {children}
                <LockIcon weight="fill" size={26} className="absolute top-2 right-2" />
            </Link>
        );
    }

    return (
        <Link to={to} className={`${base} ${normal} ${className}`}>
            {children}
        </Link>
    );
}

function MosaicPanel() {
    const [turno, setTurno] = useState(undefined);
    const [fondo] = useState(leerFondo);

    useEffect(() => {
        window.api.getTurno()
            .then(setTurno)
            .catch(() => setTurno(null));
    }, []);

    const sinTurno = turno === null;

    return (
        <div className="flex justify-center items-center">
            <div className="grid grid-cols-[repeat(10,70px)] grid-rows-[repeat(6,70px)] gap-3">

                <Tile to="/create-invoice" bloqueado={sinTurno}
                      className="col-span-4 row-span-6 flex items-end bg-gray-50 dark:bg-gray-800">
                    <ShoppingCart className="p-4" weight="thin" size={180} />
                </Tile>

                <Tile to="/storehouse"
                      className="col-span-4 row-span-3 flex items-end bg-gray-50 dark:bg-gray-800">
                    <ClipboardTextIcon className="p-4" weight="thin" size={140} />
                </Tile>

                <Tile to="/account"
                      className="col-span-2 row-span-2 flex items-center justify-center bg-gray-50 dark:bg-gray-800">
                    <InvoiceIcon weight="thin" size={80} />
                </Tile>

                <Tile to="/cash-register"
                      className="col-span-4 row-span-3 flex items-end bg-gray-50 dark:bg-gray-800">
                    <CashRegister className="p-4" weight="thin" size={140} />
                </Tile>

                <Tile to="/bar-code" bloqueado={sinTurno}
                      className="col-span-2 row-span-2 col-start-9 row-start-3 flex items-center justify-center bg-gray-50 dark:bg-gray-800">
                    <BarcodeIcon weight="thin" size={80} />
                </Tile>

                <Tile to="/customers"
                      className="col-span-2 row-span-2 col-start-9 row-start-5 flex items-center justify-center bg-gray-50 dark:bg-gray-800">
                    <AddressBookTabsIcon weight="thin" size={80} />
                </Tile>

            </div>
        </div>
    );
}

export default MosaicPanel;