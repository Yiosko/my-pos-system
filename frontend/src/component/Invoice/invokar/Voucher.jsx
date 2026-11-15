const COP = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 });
const fecha = (s) => new Date(s.replace(' ', 'T') + 'Z');

const Barra = ({ children }) => (
    <p className="bg-gray-900 text-white text-center font-bold my-1 py-0.5">{children}</p>
);
const Estrellas = () => <p className="overflow-hidden whitespace-nowrap">{'*'.repeat(60)}</p>;
const Barras    = () => <p className="overflow-hidden whitespace-nowrap">{'_'.repeat(60)}</p>;

const Espacio = ({ n = 1 }) => <div style={{ height: `${n}em` }} />;

function Voucher({ venta }) {
    const f = fecha(venta.created_at);
    return (
        <div id="factura" className="w-80 p-2 bg-white text-black text-[15px] leading-tight font-mono">
            <Estrellas />
            <Barra>*** ORIGINAL ***</Barra>
            <Estrellas />

            <Barra>DATOS DEL VENDEDOR</Barra>
            <Espacio />
            <div className="text-center">
                <p>NOMBRE DEL NEGOCIO</p>
                <p>NIT 000.000.000-0</p>
                <p>correo@negocio.com</p>
                <p>Calle: DIRECCIÓN</p>
            </div>
            <Barras />

            <Espacio />

            <p>Fecha: {f.toLocaleDateString('es-CO')}   Hora: {f.toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' })}</p>
            <p>VENTA No: {venta.numero}</p>

            <Barra>*** DATOS CLIENTE ***</Barra>
            <Espacio />
            <p>{venta.cliente_nombre}</p>
            <p>{venta.cliente_tipo_doc} {venta.cliente_documento}</p>

            <Barra>*** DETALLE ***</Barra>
            <Espacio />
            {venta.items.map(i => (
                <div key={i.id} className="mb-1">
                    <p>{i.nombre}</p>
                    <div className="flex justify-between">
                        <span>{i.cantidad} x {COP.format(i.precio)}</span>
                        <span>{COP.format(i.cantidad * i.precio)}</span>
                    </div>
                </div>
            ))}

            <Barra>*** TOTALES ***</Barra>
            <Espacio />
            <div className="flex justify-between font-bold text-lg">
                <span>TOTAL</span><span>{COP.format(venta.total)}</span>
            </div>
            {venta.pagos.map((p, i) => (
                <div key={i} className="flex justify-between">
                    <span>{p.nombre}</span><span>{COP.format(p.monto)}</span>
                </div>
            ))}
            <div className="flex justify-between">
                <span>Cambio</span><span>{COP.format(venta.cambio)}</span>
            </div>

            <Barras />
            <Espacio />
            <p className="text-center mt-2">¡Gracias por su compra!</p>
        </div>
    );
}
export default Voucher;