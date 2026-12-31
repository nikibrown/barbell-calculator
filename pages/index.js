import { useEffect, useState } from "react"
import { getSavedUnits, saveUnits } from "../lib/units"
import { getSavedBarbell } from "../lib/barbell"
import { getRemovedPlates } from "../lib/plates"
import Header from "../components/Header"
import Footer from "../components/Footer"
import Plate from "../components/Plate"
import BarbellButton from "../components/BarbellButton"
import PlateOnBarbell from "../components/PlateOnBarbell"
import Container from "../components/Container"
import { weightData } from "../data/weightData.js"
import { GoogleAnalytics } from "@next/third-parties/google"

export default function Calculator() {
    // State

    // add up the total weight
    const [weight, setWeight] = useState(0)

    // set kg or lb
    const [isPounds, setIsPounds] = useState(true)

    // make this an array of objects with the plate.weight and plate.color?
    const [platesOnBarbellRight, setPlatesOnBarbellRight] = useState([])

    const [platesOnBarbellLeft, setPlatesOnBarbellLeft] = useState([])

    // state of barbells - disable after barbell is selected - false by default
    const [barbell, setBarbell] = useState(false)

    // weight of the selected barbell, shown on the middle of the bar
    const [barbellWeight, setBarbellWeight] = useState(0)

    // reset button
    const [reset, setReset] = useState(false)

    // track last plate added
    const [lastPlateAdded, setLastPlateAdded] = useState(null)

    // Undo button
    const [undo, setUndo] = useState(false)

    // plates the user's gym doesn't have (from Settings), per unit
    const [removedPlates, setRemovedPlates] = useState({ lb: [], kg: [] })
    const units = isPounds ? "lb" : "kg"

    // only the plates the user has
    const available = (plates) =>
        plates.filter((plate) => !removedPlates[units].includes(plate.weight))
    // true when some plates for this unit were removed in Settings
    const hasLimitedPlates = removedPlates[units].length > 0

    // the preferred barbell from Settings goes straight on the bar
    const selectPreferredBarbell = (unit) => {
        const preferred = getSavedBarbell(unit)
        if (preferred !== null) {
            setWeight(preferred)
            setBarbell(true)
            setBarbellWeight(preferred)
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
    const addWeight = (plate) => {
        if (!barbell) {
            alert("Hey meathead, select a barbell first!")
            return
        }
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

    // pick a bar, or swap to a different one: any plates stay on and
    // the total changes by the difference between the bars
    const addBarbellWeight = (bar) => {
        const oldBar = barbell ? barbellWeight : 0
        setWeight(weight - oldBar + bar)
        setBarbell(true)
        setBarbellWeight(bar)
    }

    // Add undo btn functionality:
    // Clicking the undo button removes the last pair of weights added to the barbell

    const undoLastPlate = () => {
        // ✅ check if we have plates on the barbell
        if (platesOnBarbellRight.length) {
            setUndo(true)

            // ✅ add undo button component

            // ✅ get last plate added - can i get this from platesOnBarbellRight?
            const lastPlate =
                platesOnBarbellRight[platesOnBarbellRight.length - 1]

            // put lastPlate in our state that we pass into Plate.js
            setLastPlateAdded(lastPlate)

            // ✅ subtract double the plate weight
            setWeight(weight - lastPlate.weightNum * 2)

            // ✅ removes the last weightPlate from the end of the platesOnBarbellRight array
            setPlatesOnBarbellRight((existingPlates) =>
                existingPlates.slice(0, -1)
            )

            // ✅ removes the last weightPlate from the beginning of the platesOnBarbellLeft array
            setPlatesOnBarbellLeft((existingPlates) => existingPlates.slice(1))
        } else {
            // TODO: add non alert error msg
            alert("No plates on barbell to remove!")
        }
    }

    // clear the bar, then put the preferred barbell (if any) back on.
    // unit is passed when switching units, since isPounds isn't updated yet
    const resetEverything = (unit = units) => {
        setReset(true)
        setWeight(0)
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
        <div className="app-container">
            <Header
                undoLastPlate={undoLastPlate}
                resetEverything={resetEverything}
            />

            <main>
                <section className="total-weight-section">
                    <h2 className="total-weight" aria-live="polite">
                        <span>
                            {weight}
                            <small>{isPounds ? "lb" : "kg"}</small>
                        </span>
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

                            <div className="column column--grow">
                                <h2 className="label" id="barbells-label">
                                    Barbell
                                </h2>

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
                    </Container>
                </section>

                <section
                    className={`plates-section ${
                        hasLimitedPlates ? "plates-section--limited" : ""
                    }`}
                >
                    <Container>
                        <h2 className="label">Plates</h2>
                        <div className="large-plates">
                            {isPounds
                                ? available(
                                      weightData.plates.lbLargePlates
                                  ).map((plate, index) => (
                                      <Plate
                                          plateSize={plate.size}
                                          plateColor={plate.color}
                                          weightNum={plate.weight}
                                          onPress={() => addWeight(plate)}
                                          barbellSelected={barbell}
                                          reset={reset}
                                          setReset={setReset}
                                          undo={undo}
                                          setUndo={setUndo}
                                          lastPlateAdded={lastPlateAdded}
                                          key={index}
                                          type={plate.size}
                                          unit={"lb"}
                                      />
                                  ))
                                : available(
                                      weightData.plates.kgLargePlates
                                  ).map((plate, index) => (
                                      <Plate
                                          plateSize={plate.size}
                                          plateColor={plate.color}
                                          weightNum={plate.weight}
                                          onPress={() => addWeight(plate)}
                                          barbellSelected={barbell}
                                          reset={reset}
                                          setReset={setReset}
                                          undo={undo}
                                          setUndo={setUndo}
                                          lastPlateAdded={lastPlateAdded}
                                          key={index}
                                          type={plate.type}
                                          unit={"kg"}
                                      />
                                  ))}
                        </div>

                        <div className="small-plates">
                            {isPounds
                                ? available(
                                      weightData.plates.lbSmallPlates
                                  ).map((plate, index) => (
                                      <Plate
                                          plateSize={plate.size}
                                          plateColor={plate.color}
                                          weightNum={plate.weight}
                                          onPress={() => addWeight(plate)}
                                          barbellSelected={barbell}
                                          reset={reset}
                                          setReset={setReset}
                                          undo={undo}
                                          setUndo={setUndo}
                                          lastPlateAdded={lastPlateAdded}
                                          key={index}
                                          type={plate.type}
                                          unit={"lb"}
                                      />
                                  ))
                                : available(
                                      weightData.plates.kgSmallPlates
                                  ).map((plate, index) => (
                                      <Plate
                                          plateSize={plate.size}
                                          plateColor={plate.color}
                                          weightNum={plate.weight}
                                          onPress={() => addWeight(plate)}
                                          barbellSelected={barbell}
                                          reset={reset}
                                          setReset={setReset}
                                          undo={undo}
                                          setUndo={setUndo}
                                          lastPlateAdded={lastPlateAdded}
                                          key={index}
                                          type={plate.type}
                                          unit={"kg"}
                                      />
                                  ))}
                        </div>
                    </Container>
                </section>
            </main>
            <Footer
                link={{
                    href: "/reverse-calculator",
                    label: "Reverse calculator \u2192",
                }}
            />
            <GoogleAnalytics gaId="G-PKWXFSGSLF" />
        </div>
    )
}
