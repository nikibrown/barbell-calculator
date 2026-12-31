// The unit the user picked ("lb" or "kg"), saved in localStorage.
// Only call these in the browser (e.g. inside useEffect or a click
// handler): the server has no localStorage.

export function getSavedUnits() {
    try {
        // strip quotes left by an older version that saved it as JSON ("\"kg\"")
        const saved = localStorage.getItem("units")?.replaceAll('"', "")
        return saved === "lb" || saved === "kg" ? saved : null
    } catch (e) {
        return null
    }
}

export function saveUnits(units) {
    try {
        // a plain string, so it shows as kg (not "\"kg\"") in DevTools
        localStorage.setItem("units", units)
    } catch (e) {}
}
