import { useEffect, useState } from "react"
import { getSavedUnits, saveUnits } from "../lib/units"
import { getSavedBarbell } from "../lib/barbell"
import { getRemovedPlates } from "../lib/plates"
import Head from "next/head"
import HeaderNoBanner from "../components/HeaderNoBanner"
import Footer from "../components/Footer"
import BarbellButton from "../components/BarbellButton"
import PlateOnBarbell from "../components/PlateOnBarbell"
import Container from "../components/Container"
import { weightData } from "../data/weightData.js"
import { GoogleAnalytics } from "@next/third-parties/google"

export default function ReverseCalculator() {
    // State

    // add up the total weight
    const [weight, setWeight] = useState(0)

    // set totalWeight from user input?
    const [totalWeight, setTotalWeight] = useState("")

    // weight at the top of the app
    const [displayWeight, setDisplayWeight] = useState("0")

    // after first plate calculation reset on second button click
    const [calculateBtnClicked, setCalculateBtnClicked] = useState(false)

    // store clicked plates in a state array
    const [platesOnBarbellRight, setPlatesOnBarbellRight] = useState([])
    const [platesOnBarbellLeft, setPlatesOnBarbellLeft] = useState([])

    // TODO: Rename. state of barbells - disable after barbell is selected - false by default
    const [barbell, setBarbell] = useState(false)

    // set barbellWeight for reverse calculator
    const [barbellWeight, setBarbellWeight] = useState(0)

    // set kg or lb
    const [isPounds, setIsPounds] = useState(true)

    // the slider: below 100%, Calculate Plates loads that percent of the
    // entered weight. At 100% it's a normal calculation.
    const [percent, setPercent] = useState(100)

    // shown under the total after a percentage calculation, e.g. "80% of 237 lb"
    const [percentNote, setPercentNote] = useState("")

    // plates the user's gym doesn't have (from Settings), per unit
    const [removedPlates, setRemovedPlates] = useState({ lb: [], kg: [] })

    // the preferred barbell from Settings goes straight on the bar
    const selectPreferredBarbell = (unit) => {
        const preferred = getSavedBarbell(unit)
        if (preferred !== null) {
            setWeight(preferred)
            setBarbell(true)
            setBarbellWeight(preferred)
            setDisplayWeight(preferred)
        }
    }

    // start with the saved settings, read once in the browser
    useEffect(() => {
        const savedUnits = getSavedUnits() || "lb"
        setIsPounds(savedUnits === "lb")
        setRemovedPlates({
            lb: getRemovedPlates("lb"),
            kg: getRemovedPlates("kg"),
        })
        selectPreferredBarbell(savedUnits)
    }, [])

    // functions
    const handleWeightInputChange = (e) => {
        setTotalWeight(e.target.value) // updates state with current value of input
    }

    // auto: the slider and a barbell swap recalculate on their own, so they
    // skip the alerts and the scroll to the top. percentValue is passed in
    // because the slider's new value isn't in state yet.
    const reverseCalculateBarbellWeights = (
        totalWeight,
        percentValue = percent,
        auto = false,
        newBar
    ) => {
        // under 100% loads a percentage of the weight
        const percentMode = percentValue < 100

        // newBar: a bar that was just picked, so it isn't in state yet
        const bar = newBar ?? barbellWeight

        if (!barbell && newBar === undefined) {
            if (!auto) alert("Hey meathead, select a barbell first!")
            return
        }

        if (!totalWeight) {
            if (!auto) alert("Hey meathead, enter a weight first!")
            return
        }

        const unit = isPounds ? "lb" : "kg"

        // plates from data/weightData.js, heaviest first, minus any the
        // user removed in Settings (it always keeps at least one)
        const selectedPlates = (
            isPounds
                ? [
                      ...weightData.plates.lbLargePlates,
                      ...weightData.plates.lbSmallPlates,
                  ]
                : [
                      ...weightData.plates.kgLargePlates,
                      ...weightData.plates.kgSmallPlates,
                  ]
        ).filter((plate) => !removedPlates[unit].includes(plate.weight))

        // in percentage mode, load that percent of the entered weight,
        // rounded to the closest weight the plates can make: a pair of the
        // smallest plate (0.5 lb or 1 kg) at a time on top of the bar
        if (percentMode) {
            const step = 2 * Math.min(...selectedPlates.map((p) => p.weight))
            const exactWeight = (Number(totalWeight) * percentValue) / 100
            const percentWeight =
                Math.round(
                    (bar + Math.round((exactWeight - bar) / step) * step) * 100
                ) / 100

            if (percentWeight <= bar) {
                if (auto) return
                alert(
                    `Hey meathead, ${percentValue}% of ${totalWeight}${unit} is ${percentWeight}${unit}, which isn't more than the ${bar}${unit} barbell!`
                )
                return
            }

            setPercentNote(`${percentValue}% of ${totalWeight} ${unit}`)
            totalWeight = percentWeight
        } else {
            if (Number(totalWeight) <= bar) {
                if (auto) return
                alert(
                    `Hey meathead, your weight needs to be more than the ${bar}${unit} barbell!`
                )
                return
            }

            setPercentNote("")
        }

        if (calculateBtnClicked) {
            setWeight(0)
            // setTotalWeight("")
            setPlatesOnBarbellRight([])
            setPlatesOnBarbellLeft([])
        }

        const enteredWeight = Number(totalWeight)

        // subtract barbell weight. Rounding to 2 decimals here and below
        // stops floating point noise (32.8 - 6.8 = 25.999999999999996)
        // from dropping a plate.
        totalWeight = Math.round((totalWeight - bar) * 100) / 100

        // One pass, heaviest plate first, is enough: after each plate
        // what's left is less than a pair of it. (The old while loop
        // never ended when the leftover was smaller than a pair of the
        // smallest plates, e.g. 45.3 lb on a 45 lb bar.)
        selectedPlates.forEach((plate) => {
            let plateCount = 0

            if (totalWeight / plate.weight >= 2) {
                // set plateCount and round down
                plateCount = Math.floor(totalWeight / plate.weight)

                // if plateCount is odd we probably dont want that...
                if (plateCount % 2 !== 0) {
                    // odd plateCount - lets get rid of one of them
                    plateCount = plateCount - 1
                }

                // subtract plateCount from totalWeight
                totalWeight =
                    Math.round(
                        (totalWeight - plateCount * plate.weight) * 100
                    ) / 100
            }

            // add weights to barbell
            if (plateCount) {
                // addWeight plateCount / 2 number of times (each side)
                for (let i = 0; i < plateCount / 2; i++) {
                    addWeightToBarbell(plate)
                }
            }
        })

        // weight actually on the bar, rounded to hide floating point noise
        const loadedWeight =
            Math.round((enteredWeight - totalWeight) * 100) / 100

        setDisplayWeight(loadedWeight)

        // the entered weight can't be made exactly with pairs of plates.
        // (In percentage mode the note under the total explains the number.)
        if (loadedWeight !== enteredWeight && !percentMode && !auto) {
            // if plates were removed in Settings, say that's why
            const withYourPlates = removedPlates[unit].length
                ? " with your plates"
                : ""
            alert(
                `Hey meathead, ${enteredWeight}${unit} can't be loaded exactly${withYourPlates}. The closest is ${loadedWeight}${unit}.`
            )
        }

        // ios centers the page when you tap on an input so scroll back up to the top of the page
        if (!auto) {
            window.scrollTo({
                top: 0,
                behavior: "smooth", // This makes the scroll smooth
            })
        }

        // setCalculateBtnClicked after this runs for the first time. Then we clear the barbell before we calculate additional times
        setCalculateBtnClicked(true)
    }

    const addWeightToBarbell = (plate) => {
        setWeight(weight + plate.weight * 2)
        // adds the clicked weightPlate to the end of the platesOnBarbell array
        setPlatesOnBarbellRight((existingPlates) => [
            ...existingPlates,
            {
                weightNum: plate.weight,
                plateColor: plate.color,
                plateSize: plate.size,
            },
        ])
        // adds the clicked weightPlate to the beginning of the platesOnBarbell array
        setPlatesOnBarbellLeft((existingPlates) => [
            {
                weightNum: plate.weight,
                plateColor: plate.color,
                plateSize: plate.size,
            },
            ...existingPlates,
        ])
    }

    // pick a bar, or swap to a different one
    const addBarbellWeight = (bar) => {
        setBarbell(true)
        setBarbellWeight(bar)

        // start from the empty bar: its weight shows at the top
        setWeight(bar)
        setDisplayWeight(bar)
        setPlatesOnBarbellRight([])
        setPlatesOnBarbellLeft([])
        setPercentNote("")

        // plates were already worked out? redo them for the new bar.
        // (If the weight doesn't fit the new bar, it stays empty.)
        if (calculateBtnClicked && totalWeight) {
            reverseCalculateBarbellWeights(totalWeight, percent, true, bar)
        }
    }

    // clear everything, then put the preferred barbell (if any) back on.
    // unit is passed when switching units, since isPounds isn't updated yet
    const resetEverything = (unit = isPounds ? "lb" : "kg") => {
        setWeight(0)
        setTotalWeight("")
        setDisplayWeight("")
        setPercentNote("")
        setPercent(100)
        setBarbell(false)
        setPlatesOnBarbellRight([])
        setPlatesOnBarbellLeft([])
        selectPreferredBarbell(unit)
    }

    const switchUnits = (boolean) => {
        const unit = boolean ? "lb" : "kg"
        resetEverything(unit)
        setIsPounds(boolean)
        saveUnits(unit)
    }

    return (
        <div className="app-container reverse-calculator">
            <Head>
                <title>🏋️💪 Reverse Barbell Calculator</title>
            </Head>

            <HeaderNoBanner resetEverything={resetEverything} />

            <main>
                <section className="total-weight-section">
                    <h2 className="total-weight" aria-live="polite">
                        <span>
                            {displayWeight ? <>{displayWeight}</> : <>&nbsp;</>}
                            <small>{isPounds ? "lb" : "kg"}</small>
                        </span>
                        {percentNote && (
                            <span className="percent-note">{percentNote}</span>
                        )}
                    </h2>
                    <section className="plates-on-barbell-section">
                        <div
                            className={
                                barbell
                                    ? "barbell-container barbell-selected"
                                    : "barbell-container"
                            }
                        >
                            <div className="plates-on-barbell left-plates">
                                {platesOnBarbellLeft.map((plate, index) => (
                                    <PlateOnBarbell
                                        plateSize={plate.plateSize}
                                        plateColor={plate.plateColor}
                                        weightNum={plate.weightNum}
                                        key={index}
                                    />
                                ))}
                            </div>
                            <div className="plates-on-barbell right-plates">
                                {platesOnBarbellRight.map((plate, index) => (
                                    <PlateOnBarbell
                                        plateSize={plate.plateSize}
                                        plateColor={plate.plateColor}
                                        weightNum={plate.weightNum}
                                        key={index}
                                    />
                                ))}
                            </div>

                            {barbell && (
                                <span className="bar-weight">
                                    {barbellWeight}
                                </span>
                            )}
                        </div>
                    </section>
                </section>

                <section className="barbells-section">
                    <Container>
                        <div className="flex-container">
                            <div className="column weight-units">
                                <h3 className="label" id="units-label">
                                    Units
                                </h3>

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
                                        checked={isPounds}
                                        onChange={() => switchUnits(true)}
                                    />
                                    <label htmlFor="lb">lb</label>

                                    <input
                                        type="radio"
                                        value="kg"
                                        id="kg"
                                        name="unit"
                                        checked={!isPounds}
                                        onChange={() => switchUnits(false)}
                                    />
                                    <label htmlFor="kg">kg</label>
                                </div>
                            </div>

                            <div className="column column--grow barbell">
                                <h3 className="label" id="barbells-label">
                                    Barbell
                                </h3>

                                <div
                                    className="segmented"
                                    role="group"
                                    aria-labelledby="barbells-label"
                                >
                                    {isPounds
                                        ? weightData.barbells.lbBarbells.map(
                                              (bar, index) => (
                                                  <BarbellButton
                                                      weightNum={bar}
                                                      onPress={() => {
                                                          addBarbellWeight(bar)
                                                      }}
                                                      selected={
                                                          barbell &&
                                                          barbellWeight === bar
                                                      }
                                                      key={index}
                                                      unit={"lb"}
                                                  />
                                              )
                                          )
                                        : weightData.barbells.kgBarbells.map(
                                              (bar, index) => (
                                                  <BarbellButton
                                                      weightNum={bar}
                                                      onPress={() => {
                                                          addBarbellWeight(bar)
                                                      }}
                                                      selected={
                                                          barbell &&
                                                          barbellWeight === bar
                                                      }
                                                      key={index}
                                                      unit={"kg"}
                                                  />
                                              )
                                          )}
                                </div>
                            </div>
                        </div>

                        <div className="weight-input">
                            <label className="label" htmlFor="weight-input">
                                Enter Weight
                            </label>
                            <div className="weight-row">
                                <div className="field">
                                    <input
                                        id="weight-input"
                                        type="number"
                                        onChange={handleWeightInputChange}
                                        value={totalWeight}
                                        inputMode="decimal"
                                    />
                                    <span className="field__unit">
                                        {isPounds ? "lb" : "kg"}
                                    </span>
                                </div>
                            </div>
                        </div>

                        <input
                            className="button button--block"
                            type="submit"
                            value="Calculate Plates"
                            onClick={() => {
                                reverseCalculateBarbellWeights(totalWeight)
                            }}
                        />
                        <div className="percent-slider animated-arrow">
                            <div className="percent-slider__head">
                                <label
                                    className="label"
                                    htmlFor="percent-input"
                                >
                                    Percent
                                </label>
                                <span
                                    className="percent-slider__value"
                                    aria-hidden="true"
                                >
                                    {percent}
                                    <small>%</small>
                                </span>
                            </div>
                            <input
                                id="percent-input"
                                type="range"
                                min="40"
                                max="100"
                                step="1"
                                value={percent}
                                onChange={(e) => {
                                    const value = Number(e.target.value)
                                    setPercent(value)
                                    reverseCalculateBarbellWeights(
                                        totalWeight,
                                        value,
                                        true
                                    )
                                }}
                                aria-valuetext={`${percent} percent`}
                                style={{
                                    "--fill": `${((percent - 40) / 60) * 100}%`,
                                }}
                            />
                            <div
                                className="percent-slider__ticks"
                                aria-hidden="true"
                            >
                                <span>40%</span>
                                <span>70%</span>
                                <span>100%</span>
                            </div>
                        </div>
                    </Container>
                </section>
            </main>
            <Footer link={{ href: "/", label: "\u2190 Barbell calculator" }} />
            <GoogleAnalytics gaId="G-PKWXFSGSLF" />
        </div>
    )
}
