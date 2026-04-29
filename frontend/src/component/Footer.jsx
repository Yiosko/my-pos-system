

import { useState, useEffect } from 'react'
import { BatteryFull, BatteryCharging, BatteryWarning, BatteryMedium, BatteryLow, BatteryHigh } from "phosphor-react"
import { WifiHigh, WifiSlash } from "phosphor-react"
import { Cpu } from "phosphor-react"

function Footer() {
    const [batteryLevel, setBatteryLevel] = useState(null)
    const [batteryCharging, setBatteryCharging] = useState(false)
    const [isOnline, setIsOnline] = useState(navigator.onLine)
    const [memoryUsage, setMemoryUsage] = useState(null)

    useEffect(() => {
        if ('getBattery' in navigator) {
            navigator.getBattery().then(battery => {
                setBatteryLevel(battery.level * 100)
                setBatteryCharging(battery.charging)
                battery.addEventListener('levelchange', () => setBatteryLevel(battery.level * 100))
                battery.addEventListener('chargingchange', () => setBatteryCharging(battery.charging))
            }).catch(() => setBatteryLevel(null))
        }
    }, [])

    useEffect(() => {
        const handleOnline = () => setIsOnline(true)
        const handleOffline = () => setIsOnline(false)

        window.addEventListener('online', handleOnline)
        window.addEventListener('offline', handleOffline)

        return () => {
            window.removeEventListener('online', handleOnline)
            window.removeEventListener('offline', handleOffline)
        }
    }, [])

    useEffect(() => {
        const updateMemory = () => {
            if (performance.memory) {
                const usedJSHeapSize = performance.memory.usedJSHeapSize
                const totalJSHeapSize = performance.memory.totalJSHeapSize
                const percentage = Math.round((usedJSHeapSize / totalJSHeapSize) * 100)
                setMemoryUsage(percentage)
            }
        }

        updateMemory()
        const interval = setInterval(updateMemory, 5000)
        return () => clearInterval(interval)
    }, [])

    const getBatteryColor = () => {
        if (batteryLevel === null) return 'text-gray-500 animate-pulse'
        if (batteryLevel <= 20) return 'text-red-500 animate-pulse'
        if (batteryLevel <= 50) return 'text-yellow-500'
        return 'text-green-500'
    }

    const getMemoryColor = () => {
        if (memoryUsage === null) return 'text-gray-500'
        if (memoryUsage >= 80) return 'text-red-500'
        if (memoryUsage >= 60) return 'text-yellow-500'
        return 'text-green-500'
    }

    return (
        <footer 
            className="border-t-2 sticky bottom-0 z-50 shadow-md transition-colors duration-200 bg-gray-100 border-gray-300 dark:bg-gray-700 dark:border-gray-800"
        >
            <div className="mx-auto h-12 flex w-full items-center justify-between px-4 lg:px-8">
            <div className="flex items-center gap-2 pr-6 border-r border-gray-300 dark:border-gray-400">
                {batteryCharging ? (
                    <BatteryCharging size={22} weight="bold" className={getBatteryColor()} />
                ) : batteryLevel === null ? (
                    <BatteryWarning size={22} weight="bold" className={getBatteryColor()} />
                ) : batteryLevel <= 20 ? (
                    <BatteryLow size={22} weight="bold" className={getBatteryColor()} />
                ) : batteryLevel <= 50 ? (
                    <BatteryMedium size={22} weight="bold" className={getBatteryColor()} />
                ) : batteryLevel <= 80 ? (
                    <BatteryHigh size={22} weight="bold" className={getBatteryColor()} />
                ) : (
                    <BatteryFull size={22} weight="regular" className={getBatteryColor()} />
                )}

                <span className={`text-sm font-mono font-bold ${getBatteryColor()}`}>
                    {batteryLevel !== null ? `${Math.round(batteryLevel)}%` : '--'}
                </span>
            </div>

                <div className="h-8 w-px bg-gray-300 dark:bg-gray-400 mx-4" />

                <div className="flex items-center gap-2 px-6">
                    <Cpu size={18} weight="duotone" className={getMemoryColor()} />
                    <div className="w-20 h-2 bg-gray-300 dark:bg-gray-600 rounded-full overflow-hidden">
                        <div 
                            className={`h-full transition-all duration-500 ${memoryUsage >= 80 ? 'bg-red-500' : memoryUsage >= 60 ? 'bg-yellow-500' : 'bg-green-500'}`}
                            style={{ width: `${memoryUsage !== null ? memoryUsage : 0}%` }}
                        />
                    </div>
                    <span className={`text-xs font-mono font-bold ${getMemoryColor()}`}>
                        {memoryUsage !== null ? `${memoryUsage}%` : '--'}
                    </span>
                </div>

                <div className="h-8 w-px bg-gray-300 dark:bg-gray-400 mx-4" />

                <div className="flex items-center gap-2 pl-6 border-l border-gray-300 dark:border-gray-400">
                        {isOnline ? <WifiHigh size={20} weight="bold" className="text-green-500" /> : <WifiSlash size={20} weight="bold" className="text-red-500" />}
                </div>
            </div>
        </footer>
    )
}

export default Footer