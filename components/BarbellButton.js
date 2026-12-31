// One barbell choice. The page decides which bar is selected (it may be
// the preferred bar from Settings). Tapping another bar swaps it.
export default function Barbell({
    weightNum,
    onPress,
    selected,
    unit,
}) {
    return (
        <span className="barbell-button-wrapper">
            <button
                type="button"
                className={`barbell-button ${selected ? "selected" : ""}`}
                onClick={onPress}
                aria-pressed={selected}
            >
                <span>
                    {weightNum}
                    <span className="unit-small">{unit}</span>
                </span>
            </button>
        </span>
    )
}
