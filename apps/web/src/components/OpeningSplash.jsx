"use client";

import { useEffect, useRef, useState } from "react";

const sessionKey = "portfolio-opening-seen";

export default function OpeningSplash() {
    const [visible, setVisible] = useState(false);
    const started = useRef(false);

    useEffect(() => {
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || window.location.hash) return;
        if (!started.current) {
            try {
                if (sessionStorage.getItem(sessionKey)) return;
                sessionStorage.setItem(sessionKey, "1");
                started.current = true;
            } catch {
                return;
            }
        }

        const dismiss = () => setVisible(false);
        setVisible(true);
        const timeout = window.setTimeout(dismiss, 850);
        window.addEventListener("keydown", dismiss, { once: true });
        window.addEventListener("pointerdown", dismiss, { once: true });
        return () => {
            window.clearTimeout(timeout);
            window.removeEventListener("keydown", dismiss);
            window.removeEventListener("pointerdown", dismiss);
        };
    }, []);

    if (!visible) return null;

    return (
        <div className="opening-splash" aria-hidden="true" onAnimationEnd={(event) => {
            if (event.target === event.currentTarget) setVisible(false);
        }}>
            <div className="site-width opening-wordmark">Mayank Sharma<span>.</span></div>
        </div>
    );
}
