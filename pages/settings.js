import { useState, useEffect } from "react"
import Head from "next/head"
import HeaderSettings from "../components/HeaderSettings"
import Container from "../components/Container"
import Footer from "../components/Footer"
import { getSavedUnits, saveUnits } from "../lib/units"
import { getSavedBarbell, saveBarbell } from "../lib/barbell"
import { getRemovedPlates, saveRemovedPlates } from "../lib/plates"
import { applyTheme, getTheme, resetTheme } from "../lib/theme"
import { MoonIcon, SunIcon } from "../components/Icons"
import { weightData } from "../data/weightData.js"
import { GoogleAnalytics } from "@next/third-parties/google"

export default function Settings() {
    // State: what's showing; the saved copies live in localStorage
    const [units, setUnits] = useState("lb")

    // preferred barbell for each unit; null means no preference
    const [barbells, setBarbells] = useState({ lb: null, kg: null })

    // plates the user's gym doesn't have, per unit; empty = all available
    const [removedPlates, setRemovedPlates] = useState({ lb: [], kg: [] })

    // light or dark; null until we can read it in the browser
    const [theme, setTheme] = useState(null)

    // read the saved choices once, in the browser
    useEffect(() => {
        setUnits(getSavedUnits() || "lb")
        setBarbells({ lb: getSavedBarbell("lb"), kg: getSavedBarbell("kg") })
        setRemovedPlates({
            lb: getRemovedPlates("lb"),
            kg: getRemovedPlates("kg"),
        })
        // whatever is showing: the saved choice or the device setting
        setTheme(getTheme())
    }, [])

    // this unit's barbells and plates (keys are lbBarbells, kgLargePlates...)
    const barbellOptions = weightData.barbells[`${units}Barbells`]
    const largePlates = weightData.plates[`${units}LargePlates`]
    const smallPlates = weightData.plates[`${units}SmallPlates`]

    const selectedBarbell = barbells[units]
    const removed = removedPlates[units]
    const platesLeft = largePlates.length + smallPlates.length - removed.length

    // every change below updates the state, then saves it

    const changeUnits = (newUnits) => {
        setUnits(newUnits)
        saveUnits(newUnits)
    }

    // tap a bar to pick it, tap it again to clear it
    const toggleBarbell = (weight) => {
        const newBarbell = selectedBarbell === weight ? null : weight
        setBarbells({ ...barbells, [units]: newBarbell })
        saveBarbell(units, newBarbell)
    }

    // the removed plates for the current unit
    const updateRemoved = (list) => {
        setRemovedPlates({ ...removedPlates, [units]: list })
        saveRemovedPlates(units, list)
    }

    // tap to remove a plate, tap again to bring it back
    const togglePlate = (weight) => {
        const isRemoved = removed.includes(weight)

        // keep at least one plate, or the calculator has nothing to use
        if (!isRemoved && platesLeft === 1) return

        updateRemoved(
            isRemoved
                ? removed.filter((w) => w !== weight)
                : [...removed, weight]
        )
    }

    const resetPlates = () => updateRemoved([])

    const changeTheme = (newTheme) => {
        applyTheme(newTheme)
        setTheme(newTheme)
    }

    // back to the defaults: lb, no barbell, every plate, device theme
    const resetAllSettings = () => {
        if (!window.confirm("Reset all settings back to the defaults?")) return

        changeUnits("lb")
        setBarbells({ lb: null, kg: null })
        setRemovedPlates({ lb: [], kg: [] })
        for (const u of ["lb", "kg"]) {
            saveBarbell(u, null)
            saveRemovedPlates(u, [])
        }
        setTheme(resetTheme())
    }

    // one plate button; same look as the calculator's plates
    const renderPlate = (plate) => {
        const isRemoved = removed.includes(plate.weight)
        const isLastOne = !isRemoved && platesLeft === 1
        const label = plate.weight.toString().replace("0.", ".") // 0.25 → .25

        return (
            <button
                type="button"
                key={plate.weight}
                className={`plate-button plate-button--${plate.size} plate--${
                    plate.color
                }${isRemoved ? " plate-button--removed" : ""}`}
                aria-pressed={!isRemoved}
                aria-disabled={isLastOne}
                aria-label={`${label} ${units}${isRemoved ? ", removed" : ""}`}
                onClick={() => togglePlate(plate.weight)}
            >
                <span className="plate-button__num" aria-hidden="true">
                    {label}
                    <span className="plate-button__unit">{units}</span>
                </span>
            </button>
        )
    }

    return (
        <div className="app-container settings-page">
            <Head>
                <title>🏋️💪 Settings</title>
            </Head>

            <HeaderSettings />

            <main>
                <section className="barbells-section">
                    <Container>
                        <div className="flex-container">
                            <div className="column">
                                <h2 className="label" id="units-label">
                                    Units
                                </h2>

                                <div
                                    className="segmented"
                                    role="radiogroup"
                                    aria-labelledby="units-label"
                                >
                                    <input
                                        type="radio"
                                        value="lb"
                                        id="lb"
                                        name="unit"
                                        checked={units === "lb"}
                                        onChange={() => changeUnits("lb")}
                                    />
                                    <label htmlFor="lb">lb</label>

                                    <input
                                        type="radio"
                                        value="kg"
                                        id="kg"
                                        name="unit"
                                        checked={units === "kg"}
                                        onChange={() => changeUnits("kg")}
                                    />
                                    <label htmlFor="kg">kg</label>
                                </div>
                            </div>

                            <div className="column column--grow">
                                <h2 className="label" id="barbells-label">
                                    Barbell
                                </h2>

                                <div
                                    className="segmented"
                                    role="group"
                                    aria-labelledby="barbells-label"
                                >
                                    {barbellOptions.map((weight) => (
                                        <button
                                            type="button"
                                            key={weight}
                                            className={`barbell-button ${
                                                selectedBarbell === weight
                                                    ? "selected"
                                                    : ""
                                            }`}
                                            aria-pressed={
                                                selectedBarbell === weight
                                            }
                                            onClick={() =>
                                                toggleBarbell(weight)
                                            }
                                        >
                                            <span>
                                                {weight}
                                                <span className="unit-small">
                                                    {units}
                                                </span>
                                            </span>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </Container>
                </section>

                <section className="plates-settings">
                    <Container>
                        <h2 className="label" id="plates-label">
                            Plates
                        </h2>
                        <p className="settings-hint">
                            Tap a plate to remove. Tap it again to add it back.
                        </p>

                        <div
                            className="large-plates"
                            role="group"
                            aria-labelledby="plates-label"
                        >
                            {largePlates.map(renderPlate)}
                        </div>
                        <div
                            className="small-plates"
                            role="group"
                            aria-labelledby="plates-label"
                        >
                            {smallPlates.map(renderPlate)}
                        </div>

                        {platesLeft === 1 && (
                            <p className="settings-hint" role="status">
                                You need at least one plate.
                            </p>
                        )}

                        {removed.length > 0 && (
                            <button
                                type="button"
                                className="text-button"
                                onClick={resetPlates}
                            >
                                Reset plates
                            </button>
                        )}
                    </Container>
                </section>

                <section className="theme-section">
                    <Container>
                        <h2 className="label" id="theme-label">
                            Theme
                        </h2>

                        <div
                            className="segmented"
                            role="radiogroup"
                            aria-labelledby="theme-label"
                        >
                            <input
                                type="radio"
                                value="light"
                                id="theme-light"
                                name="theme"
                                checked={theme === "light"}
                                onChange={() => changeTheme("light")}
                            />
                            <label htmlFor="theme-light">
                                <SunIcon />
                                Light
                            </label>

                            <input
                                type="radio"
                                value="dark"
                                id="theme-dark"
                                name="theme"
                                checked={theme === "dark"}
                                onChange={() => changeTheme("dark")}
                            />
                            <label htmlFor="theme-dark">
                                <MoonIcon />
                                Dark
                            </label>
                        </div>
                    </Container>
                </section>

                <section className="reset-settings">
                    <Container>
                        <button
                            type="button"
                            className="button button--block"
                            onClick={resetAllSettings}
                        >
                            Reset all settings
                        </button>
                    </Container>
                </section>
            </main>

            <Footer link={{ href: "/", label: "\u2190 Barbell calculator" }} />
            <GoogleAnalytics gaId="G-PKWXFSGSLF" />
        </div>
    )
}
