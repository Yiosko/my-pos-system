const STEPS = ['Productos', 'Pago', 'Confirmacion'];

function Stepper({step, setStep}){
    return (
        <ol className="flex items-center justify-center gap-2 p-4">
            {STEPS.map((label, i) => {
                let num = i + 1;
                let activo = step === num;
                let hecho = step > num;

                return (
                    <li label={label} className="flex items-center gap-2">
                        <button onClick={() => {if(hecho) {setStep(num)}}} className={`flex items-center justify-center w-9 h-9 border-2 font-bold transition
                            ${activo || hecho
                                ? 'bg-gray-900 text-gray-100 border-gray-900 dark:bg-gray-100 dark:text-gray-800 dark:border-gray-100'
                                : 'text-gray-500 border-gray-400 dark:text-gray-400 dark:border-gray-600'}`}>
                            {hecho ? '✓' : num}
                        </button>

                        <span className={`font-semibold ${activo ? 'text-gray-900 dark:text-gray-100' : 'text-gray-500 dark:text-gray-400'}`}>
                            {label}
                        </span>

                        {num < STEPS.length && (
                            <div className={`w-16 h-0.5 mx-2 ${hecho ? 'bg-gray-900 dark:bg-gray-100' : 'bg-gray-300 dark:bg-gray-700'}`} />
                        )}
                    </li>
                )
            })}
        </ol>
    )
}

export default Stepper;