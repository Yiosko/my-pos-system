
import { useState, useEffect } from 'react'
import { Moon, Sun } from "phosphor-react"
import { Bell } from "phosphor-react"

function Header({ isDark, toggleTheme }) {
    const [time, setTime] = useState(new Date())
    const [notificationCount, setNotificationCount] = useState(0)

    useEffect(() => {
        const timer = setInterval(() => setTime(new Date()), 1000)
        return () => clearInterval(timer)
    }, [])

    const handleNotificationClick = () => {
        setNotificationCount(0)
    }

    const formatTime = (date) => {
        return date.toLocaleTimeString('es-ES', { 
            hour: '2-digit', 
            minute: '2-digit',
            second: '2-digit'
        })
    }

    const formatDate = (date) => {
        return date.toLocaleDateString('es-ES', { 
            weekday: 'short',
            day: 'numeric',
            month: 'short'
        })
    }


    return (
        <header 
            className="border-b-2 sticky top-0 z-50 shadow-md transition-colors duration-200 bg-gray-100 border-gray-300 dark:bg-gray-700 dark:border-gray-800"
        >
            <nav
                aria-label="Global"
                className="mx-auto h-16 flex w-full items-center px-4 lg:px-8"
            >
                <div className="flex items-center flex-1">
                    <button
                        onClick={handleNotificationClick}
                        className="relative w-10 h-10 flex items-center justify-center transition-colors duration-200 hover:bg-gray-200 dark:hover:bg-gray-400"
                        aria-label="Notificaciones"
                    >
                        <Bell size={22} weight={notificationCount > 0 ? "fill" : "regular"} className="text-gray-700 dark:text-gray-100" />
                        {notificationCount > 0 && (
                            <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center">
                                {notificationCount}
                            </span>
                        )}
                    </button>
                </div>

                <div className="hidden md:flex flex-col items-center flex-1">
                    <span className="text-sm font-medium uppercase tracking-wide text-gray-900 dark:text-gray-200">
                        {formatDate(time)}
                    </span>
                    <span className="text-2xl font-mono font-bold tracking-wider text-gray-800 dark:text-gray-100">
                        {formatTime(time)}
                    </span>
                </div>

                <div className="flex items-center justify-end flex-1 gap-4">
                    <span className="text-xs font-mono text-gray-500 dark:text-gray-400">
                        v1.0
                    </span>
                    <button
                        onClick={toggleTheme}
                        className="w-10 h-10 flex items-center justify-center transition-colors duration-200 hover:bg-gray-200 dark:hover:bg-gray-400"
                        aria-label={isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
                    >
                        {isDark ? (
                            <Sun size={22} weight="bold" className="text-gray-100" />
                        ) : (
                            <Moon size={22} weight="bold" className="text-gray-700" />
                        )}
                    </button>
                </div>
            </nav>
        </header>
    )
}

export default Header;