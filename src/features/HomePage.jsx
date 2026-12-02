import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import leaf from "../assets/images/leaf.png";
import { supabase } from "../lib/supabase";

import "../styles/home.css";

const STEPS = [
    {
        title: "Log a find",
        text: "Record the species, date and place you found it. Add coordinates, the weather and up to five photos.",
    },
    {
        title: "Keep notes",
        text: "Jot down trail names, harvesting details or anything you'll want to remember next season.",
    },
    {
        title: "Revisit your journal",
        text: "Browse every entry in one place, then filter and sort to find a specific find again.",
    },
    {
        title: "Cook what you forage",
        text: "Save recipes alongside your finds and keep track of the ones you've made.",
    },
];

// PLACEHOLDER testimonials for layout only. Replace with real user feedback
// (with permission) before this page is shown publicly.
const TESTIMONIALS = [
    {
        quote: "I finally have one place for all my morel spots, with photos and dates so I know when to go back.",
        author: "Mushroom hunter",
    },
    {
        quote: "Logging the weather with each find has taught me more about my local berry patches than years of guessing.",
        author: "Berry picker",
    },
    {
        quote: "The recipe section means my harvest notes and my kitchen notes finally live together.",
        author: "Home herbalist",
    },
];

export default function HomePage() {
    // signed-in visitors get links into the app, everyone else gets sign-up / sign-in
    const [signedIn, setSignedIn] = useState(false);

    useEffect(() => {
        let ignore = false;
        supabase.auth.getUser().then(({ data: { user } }) => {
            if (!ignore) setSignedIn(Boolean(user));
        });
        return () => { ignore = true; };
    }, []);

    return (
        <div className="home">

            {/* HERO */}
            <section className="home-hero fade-in-up">
                <p className="home-eyebrow">Your foraging field journal</p>
                <h1 className="home-title">Welcome to WildCraft</h1>
                <p className="home-lede">
                    Keep a record of the wild plants and fungi you discover, where you found them, and what you made with them.
                </p>

                <div className="home-actions">
                    {signedIn ? (
                        <>
                            <Link to="/entries" className="button" viewTransition>New entry</Link>
                            <Link to="/dashboard" className="button button-secondary" viewTransition>Open my journal</Link>
                        </>
                    ) : (
                        <>
                            <Link to="/signup" className="button" viewTransition>Start your journal</Link>
                            <Link to="/login" className="button button-secondary" viewTransition>Sign in</Link>
                        </>
                    )}
                </div>
            </section>

            {/* ABOUT */}
            <section className="home-section home-about" aria-labelledby="about-heading">
                <div className="home-about-text">
                    <p className="home-section-label">About</p>
                    <h2 id="about-heading">A journal for the wanderers</h2>
                    <p>
                        Whether you're a mushroom hunter, berry picker, herbalist, or someone who just likes to get lost
                        in the woods, WildCraft keeps track of your finds so they're never lost to memory.
                    </p>
                    <p>
                        Every entry holds the details that matter out in the field: the species, the spot, the
                        conditions, and the photos to prove it.
                    </p>
                </div>
                <img className="home-about-img" src={leaf} alt="" aria-hidden="true" />
            </section>

            {/* HOW TO USE */}
            <section className="home-section" aria-labelledby="how-heading">
                <p className="home-section-label">How to use</p>
                <h2 id="how-heading">Four steps from trail to table</h2>

                <ol className="home-steps">
                    {STEPS.map((step, index) => (
                        <li key={step.title} className="home-step">
                            <span className="home-step-number" aria-hidden="true">{index + 1}</span>
                            <h3>{step.title}</h3>
                            <p>{step.text}</p>
                        </li>
                    ))}
                </ol>
            </section>

            {/* DISCLAIMER */}
            <section className="home-section home-disclaimer" aria-labelledby="disclaimer-heading">
                <span className="home-disclaimer-icon" aria-hidden="true">!</span>
                <div>
                    <h2 id="disclaimer-heading">Never munch on a hunch</h2>
                    <p>
                        Be certain you have correctly identified a plant or fungus before eating anything found or
                        foraged in the wild. WildCraft is a journal, not an identification guide, and we are not
                        liable in the event of a misidentification.
                    </p>
                </div>
            </section>

            {/* TESTIMONIALS */}
            <section className="home-section" aria-labelledby="testimonials-heading">
                <p className="home-section-label">Testimonials</p>
                <h2 id="testimonials-heading">From fellow foragers</h2>

                <div className="home-testimonials">
                    {TESTIMONIALS.map(({ quote, author }) => (
                        <figure key={author} className="home-testimonial">
                            <blockquote>“{quote}”</blockquote>
                            <figcaption>— {author}</figcaption>
                        </figure>
                    ))}
                </div>
            </section>

            <p className="home-signoff">Happy foraging, wanderer!</p>
        </div>
    );
}
