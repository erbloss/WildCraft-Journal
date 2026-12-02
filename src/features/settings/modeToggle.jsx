import { useState } from "react";
import { THEMES, applyTheme, getStoredTheme } from "./theme";

// A switch for the settings page that flips between light and dark mode.
// Light mode is the default; the choice is remembered between visits (see theme.js).

export default function ModeToggle() {
    const [theme, setTheme] = useState(getStoredTheme);
    const isDark = theme === THEMES.DARK;

    function handleToggle() {
        const next = isDark ? THEMES.LIGHT : THEMES.DARK;
        applyTheme(next);
        setTheme(next);
    }

    return (
        <div className="mode-toggle">
            <span className={!isDark ? "mode-toggle-label active" : "mode-toggle-label"}>Light</span>

            <button
                type="button"
                role="switch"
                aria-checked={isDark}
                aria-label="Dark mode"
                className={isDark ? "mode-switch on" : "mode-switch"}
                onClick={handleToggle}
            >
                <span className="mode-switch-thumb" aria-hidden="true" />
            </button>

            <span className={isDark ? "mode-toggle-label active" : "mode-toggle-label"}>Dark</span>
        </div>
    );
}
