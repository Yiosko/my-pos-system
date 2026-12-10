import { useEffect, useState } from "react";

export function useConfig() {
    const [config, setConfig] = useState(null);
    useEffect(() => { window.api.getConfig().then(setConfig); }, []);
    return config;
}