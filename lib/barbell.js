import { weightData } from "../data/weightData.js"

// The preferred barbell, saved separately for each unit
// ("barbell-lb" and "barbell-kg"), since a 45 lb bar isn't a kg bar.
// No preference is fine: then nothing is saved.
// Only call these in the browser: the server has no localStorage.

const barbellsFor = (units) =>
    units === "kg"
        ? weightData.barbells.kgBarbells
        : weightData.barbells.lbBarbells

export function getSavedBarbell(units) {
    try {
        const saved = Number(localStorage.getItem(`barbell-${units}`))
        // only accept a bar that's actually in the list
        return barbellsFor(units).includes(saved) ? saved : null
    } catch (e) {
        return null
    }
}

// pass null to clear the preference
export function saveBarbell(units, weight) {
    try {
        if (weight === null) localStorage.removeItem(`barbell-${units}`)
        else localStorage.setItem(`barbell-${units}`, String(weight))
    } catch (e) {}
}
