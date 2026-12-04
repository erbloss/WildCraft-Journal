import { useState } from "react";
import { Outlet } from "react-router-dom";

import Navbar from "./Navbar";
import Footer from "./Footer";
import LeftColumnContent from "./LeftColumnContent";

import "../../styles/layout.css";

const COLLAPSED_KEY = "wildcraft-left-column-collapsed";

// remembered choice if there is one; otherwise start collapsed on phones,
// where the column would take a quarter of the screen
function getInitialCollapsed() {
    try {
        const saved = localStorage.getItem(COLLAPSED_KEY);
        if (saved !== null) return saved === "true";
    } catch {
        // storage blocked: fall through to the screen-size default
    }
    return window.matchMedia("(max-width: 767px)").matches;
}

export default function PageContainer() {
    const [collapsed, setCollapsed] = useState(getInitialCollapsed);

    function toggleCollapsed() {
        const next = !collapsed;
        setCollapsed(next);
        try {
            localStorage.setItem(COLLAPSED_KEY, String(next));
        } catch {
            // works for this visit, just isn't remembered
        }
    }

    return (
        <div>
            <Navbar />
            <div className="page-container">
                <aside className={collapsed ? "left-column collapsed" : "left-column"}>
                    {/* tab attached to the column's right edge: chevrons point the way the column will move */}
                    <button
                        type="button"
                        className="left-column-tab"
                        onClick={toggleCollapsed}
                        aria-expanded={!collapsed}
                        aria-controls="left-column-content"
                        aria-label={collapsed ? "Show side panel" : "Hide side panel"}
                        title={collapsed ? "Show side panel" : "Hide side panel"}
                    >
                        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor"
                            strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            {/* double chevron pointing left («); flipped by CSS when collapsed */}
                            <path d="M11 17l-5-5 5-5" />
                            <path d="M18 17l-5-5 5-5" />
                        </svg>
                    </button>

                    {/* kept mounted so the weather and specimen don't reload; inert while hidden */}
                    <div id="left-column-content" className="left-column-body" inert={collapsed}>
                        <LeftColumnContent />
                    </div>
                </aside>

                <main className="page-content soil-backdrop">
                    <section className="background-wrap">
                        <div className="content-container">
                            <Outlet />
                        </div>

                    </section>
                </main>
            </div>
            <Footer />
        </div>
    );
}
