import { useEffect, useRef } from "react";
import JsBarcode from "jsbarcode";
import { formatoDe } from "../utils/codigos";

function Codigo({ valor }) {
    const ref = useRef(null);
    useEffect(() => {
        try {
            JsBarcode(ref.current, valor, {
                format: formatoDe(valor), width: 2, height: 60, margin: 0,
                displayValue: false,
            });
            ref.current.setAttribute('preserveAspectRatio', 'none');
        } catch {}
    }, [valor]);
    return <svg ref={ref} style={{ width: '100%', height: '100%', display: 'block' }} />;
}
export default Codigo;