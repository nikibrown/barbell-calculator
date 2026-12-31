import Link from "next/link"
import FeedbackBanner from "./FeedbackBanner"
import { BackIcon } from "./Icons"

export default function HeaderSettings() {
    return (
        <>
            <FeedbackBanner />
            <header className="site-header">
                <nav className="site-header__inner">
                    <Link
                        href="/"
                        className="icon-button"
                        aria-label="Back to Barbell Calculator"
                    >
                        <BackIcon />
                    </Link>
                    <h1>Settings</h1>

                    {/* same width as the back button, so the title stays centered */}
                    <span className="site-header__spacer" aria-hidden="true" />
                </nav>
            </header>
        </>
    )
}
