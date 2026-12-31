// Light / dark mode. _document.js picks the starting theme before the
// page paints: the saved choice in localStorage ("theme"), or the
// device setting if nothing is saved. These read and change that.
// Only call them in the browser.

// the theme showing right now
export function getTheme() {
    return document.documentElement.dataset.theme === "dark" ? "dark" : "light"
}

let fadeTimer = null

// show "light" or "dark" without saving it
function showTheme(theme) {
    const root = document.documentElement

    // fade the colors only while switching (see .theme-transition)
    root.classList.add("theme-transition")
    clearTimeout(fadeTimer)
    fadeTimer = setTimeout(() => root.classList.remove("theme-transition"), 250)

    root.dataset.theme = theme
}

// switch to "light" or "dark" and remember it (overrides the device setting)
export function applyTheme(theme) {
    showTheme(theme)
    try {
        localStorage.setItem("theme", theme)
    } catch (e) {}
}

// forget the saved choice and go back to the device setting
export function resetTheme() {
    try {
        localStorage.removeItem("theme")
    } catch (e) {}
    const deviceTheme = window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light"
    showTheme(deviceTheme)
    return deviceTheme
}
