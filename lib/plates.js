// Plates the user's gym doesn't have, saved per unit as a JSON list of
// weights: "plates-lb" → [55, 0.75]. Nothing saved = every plate is
// available, so plates added to weightData later show up on their own.
// (Weights never repeat within a unit, so the weight is enough to
// identify a plate.) Only call these in the browser.

export function getRemovedPlates(units) {
    try {
        const saved = JSON.parse(localStorage.getItem(`plates-${units}`))
        return Array.isArray(saved) ? saved : []
    } catch (e) {
        return []
    }
}

export function saveRemovedPlates(units, removed) {
    try {
        if (removed.length === 0) localStorage.removeItem(`plates-${units}`)
        else localStorage.setItem(`plates-${units}`, JSON.stringify(removed))
    } catch (e) {}
}
