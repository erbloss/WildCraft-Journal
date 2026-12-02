// Light / dark mode helpers.
// The chosen mode is stored in localStorage and applied as <html data-theme="...">,
// which the [data-theme="dark"] overrides in styles.css respond to.
// Light mode is the default.

const STORAGE_KEY = "wildcraft-theme";

export const THEMES = { LIGHT: "light", DARK: "dark" };

export function getStoredTheme() {
    try {
        return localStorage.getItem(STORAGE_KEY) === THEMES.DARK ? THEMES.DARK : THEMES.LIGHT;
    } catch {
        // storage can be blocked (e.g. some private browsing modes)
        return THEMES.LIGHT;
    }
}

export function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    try {
        localStorage.setItem(STORAGE_KEY, theme);
    } catch {
        // the mode still applies for this visit, it just won't be remembered
    }
}
