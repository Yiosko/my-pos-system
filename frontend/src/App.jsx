import { useTheme } from './hooks/useTheme'
import Header from './component/Header'
import Footer from './component/Footer'
import MosaicPanel from './component/MosaicPanel'

function App() {
    const { isDark, toggleTheme } = useTheme()

    return (
        <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-gray-900 transition-colors duration-200">
            <Header isDark={isDark} toggleTheme={toggleTheme} />
            
            <main className="flex-1 bg-gray-100 dark:bg-gray-800 content-center transition-colors duration-200">
                <MosaicPanel />
            </main>
            
            <Footer />
        </div>
    )
}

export default App
