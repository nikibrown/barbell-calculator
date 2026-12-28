import { useState } from "react"

// Sends feedback to Formspree, which emails it on.
const FORMSPREE_URL = "https://formspree.io/f/xbgywrdp"

export default function FeedbackForm() {
    // "idle" | "sending" | "sent" | "error"
    const [status, setStatus] = useState("idle")

    const handleSubmit = async (event) => {
        event.preventDefault()
        setStatus("sending")

        const data = new FormData(event.target)
        // which calculator they were on
        data.append("page", window.location.pathname)

        try {
            const response = await fetch(FORMSPREE_URL, {
                method: "POST",
                body: data,
                headers: { Accept: "application/json" },
            })
            setStatus(response.ok ? "sent" : "error")
        } catch (e) {
            setStatus("error")
        }
    }

    if (status === "sent") {
        return (
            <p className="info-dialog__text" role="status">
                Thanks, meathead! 💪 Your feedback is on its way.
            </p>
        )
    }

    return (
        <form className="feedback-form" onSubmit={handleSubmit}>
            <input
                type="hidden"
                name="_subject"
                value="Barbell Calculator 2.0 feedback"
            />

            <label className="feedback-form__field">
                <span>Name (optional)</span>
                <input
                    type="text"
                    name="name"
                    autoComplete="name"
                    placeholder="Meat Head"
                />
            </label>

            <label className="feedback-form__field">
                <span>Email</span>
                <input
                    type="email"
                    name="email"
                    autoComplete="email"
                    required
                    placeholder="meathead@gainz.com"
                />
            </label>

            <label className="feedback-form__field">
                <span>Feedback</span>
                <textarea
                    name="message"
                    rows={4}
                    required
                    placeholder="Have thoughts or opinions about the user experience of barbellcalculator.com? Let us know!"
                />
            </label>

            {status === "error" && (
                <p className="feedback-form__error" role="alert">
                    Hmm, that didn't send. Try again in a sec.
                </p>
            )}

            <button
                type="submit"
                className="button feedback-form__submit"
                disabled={status === "sending"}
            >
                {status === "sending" ? "Sending…" : "Send feedback"}
            </button>
        </form>
    )
}
