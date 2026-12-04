import { useState } from "react";
import { signIn } from "./authService.js";
import { Link, useNavigate } from "react-router-dom";

import Navbar from "../../components/layout/Navbar.jsx";
import Footer from "../../components/layout/Footer.jsx";
import { useToast } from "../../components/ui/useFeedback";
import "../../styles/auth.css";

export default function LoginPage() {
    const toast = useToast();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    async function handleSubmit(e) {
        e.preventDefault();
        setMessage("");
        setLoading(true);

        const { error } = await signIn(email, password);

        setLoading(false);

        if (error) {
            setMessage(`Error: ${error.message}`);
        } else {
            toast("Signed in successfully!");

            // go to dashboard of entries upon successful submission
            navigate("/", { replace: true, viewTransition: true });
        }
    }

    return (
        <div className="auth-shell">

            <Navbar />

            {/* single dark panel, styled to match the Settings page (see auth.css) */}
            <main className="auth-page soil-backdrop">
                <section className="auth-panel">
                    <h2>Sign In</h2>
                    <p className="auth-intro">We're happy to see you back!</p>

                    <form className="auth-form" onSubmit={handleSubmit}>
                        <div className="flex-section">
                            <label htmlFor="email">Email</label>
                            <input
                                id="email"
                                type="email"
                                autoComplete="email"
                                placeholder="you@example.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>

                        <div className="flex-section">
                            <label htmlFor="password">Password</label>
                            <input
                                id="password"
                                type="password"
                                autoComplete="current-password"
                                placeholder="Password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                        </div>

                        <button type="submit" disabled={loading}>
                            {loading ? "Signing in..." : "Sign In"}
                        </button>
                    </form>

                    {message && (
                        <div className="alert" role="alert">{message}</div>
                    )}

                    <p className="auth-switch">
                        Don't have an account?{" "}
                        <Link to="/signup" viewTransition>Sign Up</Link>
                    </p>
                </section>
            </main>

            <Footer />

        </div>
    );
}