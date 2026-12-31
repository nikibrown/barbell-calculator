import { useState } from "react"
import Link from "next/link"
import { useClickAway } from "@uidotdev/usehooks"
import { CloseIcon, CoffeeIcon, HelpIcon, SettingsIcon } from "./Icons"

export default function Footer({ link }) {
    const [showInfo, setShowInfo] = useState(false)

    const ref = useClickAway(() => {
        setShowInfo(false)
    })

    return (
        <footer className="site-footer">
            {showInfo && <div className="info-overlay" aria-hidden="true" />}

            {showInfo && (
                <div
                    className="info-dialog"
                    role="dialog"
                    aria-labelledby="info-dialog-title"
                    ref={ref}
                >
                    <button
                        type="button"
                        className="info-dialog__close"
                        aria-label="Close"
                        onClick={() => {
                            setShowInfo(false)
                        }}
                    >
                        <CloseIcon />
                    </button>

                    <h2 id="info-dialog-title" className="label">
                        About
                    </h2>

                    <p className="info-dialog__text">
                        Barbell calculator is made by{" "}
                        <a href="https://nikibrown.com" target="_blank">
                            Niki Brown
                        </a>
                        , who is bad at math and getting better at javascript.
                    </p>

                    <p>
                        <a
                            className="button"
                            href="https://ko-fi.com/nikibrown"
                            target="_blank"
                        >
                            <CoffeeIcon />
                            Buy me a coffee
                        </a>
                    </p>
                </div>
            )}

            <div className="site-footer__inner">
                <Link href={link.href} className="site-footer__link">
                    {link.label}
                </Link>

                <div className="site-footer__actions">
                    <Link
                        href="/settings"
                        className="icon-button animated-arrow"
                        aria-label="Settings"
                    >
                        <SettingsIcon />
                    </Link>

                    <button
                        type="button"
                        className="icon-button"
                        aria-label="About Barbell Calculator"
                        aria-expanded={showInfo}
                        onClick={() => {
                            setShowInfo(true)
                        }}
                    >
                        <HelpIcon />
                    </button>
                </div>
            </div>
        </footer>
    )
}
