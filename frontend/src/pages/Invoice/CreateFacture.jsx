import { useTheme } from "../../hooks/useTheme";
import Footer from "../../component/Footer";
import HeaderS from "../../component/Standar/HeaderS";
import GetProducts from "../../component/Invoice/GetProducts";

function CreateFacture () {
    const { isDark, toggleTheme } = useTheme()
    return (
        <>
        <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-gray-900 transition-colors duration-200">
            <HeaderS isDark={isDark} toggleTheme={toggleTheme}  />
                <main className="flex-1 bg-gray-100 dark:bg-gray-800 content-center transition-colors duration-200">

                <GetProducts />

                </main>
            <Footer />
        </div>
        </>
    )
}

export default CreateFacture;