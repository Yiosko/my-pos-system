import { useState } from 'react'
import { useTheme } from './hooks/useTheme'
import Header from './component/Header'
import Footer from './component/Footer'
import MosaicPanel from './component/MosaicPanel'
import { leerFondo, leerOpacidad } from './utils/mosaico'

function App() {
    const { isDark, toggleTheme } = useTheme()
    const [fondo] = useState(leerFondo)
    const [opacidad] = useState(leerOpacidad)

    return (
        <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-gray-900 transition-colors duration-200">
            <Header isDark={isDark} toggleTheme={toggleTheme} />

            <main className="relative flex-1 overflow-hidden bg-gray-100 dark:bg-gray-800 content-center transition-colors duration-200">
                {fondo && (
                    <div aria-hidden
                         className="absolute inset-0 z-0 pointer-events-none"
                         style={{
                             backgroundImage: `url(${fondo})`,
                             backgroundSize: 'cover',
                             backgroundPosition: 'center',
                             opacity: opacidad,
                         }} />
                )}

                <div className="relative z-10">
                    <MosaicPanel />
                </div>
            </main>

            <Footer />
        </div>
    )
}

export default App