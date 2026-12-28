import { useEffect, useState } from "react"
import { useClickAway } from "@uidotdev/usehooks"
import FeedbackForm from "./FeedbackForm"
import { CloseIcon, PencilIcon } from "./Icons"

// Strip across the top of the page that opens the feedback form.
export default function FeedbackBanner() {
    const [open, setOpen] = useState(false)
    const close = () => setOpen(false)
    const ref = useClickAway(close)

    // Escape closes the popup too
    useEffect(() => {
        if (!open) return
        const onKey = (event) => event.key === "Escape" && close()
        document.addEventListener("keydown", onKey)
        return () => document.removeEventListener("keydown", onKey)
    }, [open])

    return (
        <div className="feedback-banner">
            <button
                type="button"
                className="feedback-banner__button"
                aria-haspopup="dialog"
                aria-expanded={open}
                onClick={() => setOpen(true)}
            >
                Have a second? We would love your feedback!
                <span aria-hidden="true">&rarr;</span>
            </button>

            {open && <div className="info-overlay" aria-hidden="true" />}

            {open && (
                <div
                    className="info-dialog info-dialog--top"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="feedback-dialog-title"
                    ref={ref}
                >
                    <button
                        type="button"
                        className="info-dialog__close"
                        aria-label="Close"
                        onClick={close}
                    >
                        <CloseIcon />
                    </button>

                    <h2 id="feedback-dialog-title" className="label">
                        Feedback
                    </h2>

                    <FeedbackForm />
                </div>
            )}
        </div>
    )
}
