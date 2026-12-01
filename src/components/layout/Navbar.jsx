import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../../lib/supabase";
import "../../styles/layout.css";


export default function Navbar() {
    const [isSticky, setIsSticky] = useState(false);
    const [user, setUser] = useState(null);
    // hamburger menu open/closed (only used on screens under 768px)
    const [menuOpen, setMenuOpen] = useState(false);

    // close the hamburger menu after a link is clicked
    function handleLinkClick(e) {
        if (e.target.closest("a")) {
            setMenuOpen(false);
        }
    }

    // apply sticky effect to navbar
    useEffect(() => {
        const handleScroll = () => {
            if (window.scrollY > 150) {
                setIsSticky(true);
            } else {
                setIsSticky(false);
            }
        };

        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    // listen for authentication from supabase session
    useEffect(() => {
        // get currently signed-in user
        async function getUser() {
            const {
                data: { user },
            } = await supabase.auth.getUser();

            setUser(user);
        }
        getUser();

        // listen for login/logout changes
        const {
            data: { subscription },
        } = supabase.auth.onAuthStateChange(
            (_event, session) => {
                setUser(session?.user ?? null);
            }
        );

        return () => {
            subscription.unsubscribe();
        };
    }, []);

    return (
        <header>
            <div className="banner-background"></div>

            <div className={`topnav-container ${isSticky ? "sticky" : ""}`}>
                <nav className="topnav">
                    {/* hamburger button - hidden on screens 768px and wider */}
                    <button
                        type="button"
                        className="menu-toggle"
                        onClick={() => setMenuOpen(!menuOpen)}
                        aria-expanded={menuOpen}
                        aria-controls="topnav-links"
                        aria-label={menuOpen ? "Close menu" : "Open menu"}
                    >
                        {/* key changes with the icon so it re-mounts and plays the spin-in animation */}
                        <span key={menuOpen ? "close" : "open"} className="menu-icon" aria-hidden="true">
                            {menuOpen ? "✕" : "☰"}
                        </span>
                    </button>

                    {/* viewTransition cross-fades the page when navigating */}
                    <div
                        id="topnav-links"
                        className={`topnav-links ${menuOpen ? "open" : ""}`}
                        onClick={handleLinkClick}
                    >
                        <Link to="/" viewTransition>Home </Link>

                        {user ? (
                            <>
                                <Link to="/dashboard" viewTransition>My Journal</Link>
                                <Link to="/entries" viewTransition>New Entry</Link>
                                <Link to="/edit" viewTransition>Edit Entry</Link>
                                <Link to="/recipes" viewTransition>Recipes</Link>
                                <Link to="/settings"
                                    viewTransition>Settings</Link>
                                <Link to="/signout" viewTransition>Sign Out</Link>
                            </>
                        ) : (
                            <Link to="/login" viewTransition>Sign In</Link>

                        )}
                    </div>

                </nav>
            </div>
        </header>
    );
}