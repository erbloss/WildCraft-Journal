import { useState } from "react";
import { signUp } from "./authService.js";
import { Link, useNavigate } from "react-router-dom";

import Navbar from "../../components/layout/Navbar.jsx";
import Footer from "../../components/layout/Footer.jsx";
import { useToast } from "../../components/ui/useFeedback";
import "../../styles/auth.css";

export default function SignupPage() {
    const toast = useToast();
    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [passwordRetyped, setPasswordRetyped] = useState("");

    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();

    async function handleSubmit(e) {
        e.preventDefault();
        setMessage("");
        setLoading(true);

        if (password === passwordRetyped) {
            const { error } = await signUp(email, password, { firstName, lastName });

            setLoading(false);

            if (error) {
                setMessage(`Error: ${error.message}`);
            } else {
                toast("Sign-up successful! Please sign in.");

                // go to login page upon successful submission
                navigate("/login", { replace: true, viewTransition: true });
            }
        }
        else {
            setMessage("INVALID: Passwords do not match");
            setLoading(false);
        }

    }

    return (
        <div className="auth-shell">
            <Navbar />

            {/* single dark panel, styled to match the Settings page (see auth.css) */}
            <main className="auth-page soil-backdrop">
                <section className="auth-panel">
                    <h2>Welcome to WildCraft!</h2>
                    <p className="auth-intro">Create an account to begin your journaling journey.</p>

                    <form className="auth-form" onSubmit={handleSubmit}>
                        <div className="auth-form-row">
                            <div className="flex-section">
                                <label htmlFor="firstName">First Name <small>(optional)</small></label>
                                <input
                                    id="firstName"
                                    type="text"
                                    autoComplete="given-name"
                                    maxLength={50}
                                    value={firstName}
                                    onChange={(e) => setFirstName(e.target.value)}
                                />
                            </div>

                            <div className="flex-section">
                                <label htmlFor="lastName">Last Name <small>(optional)</small></label>
                                <input
                                    id="lastName"
                                    type="text"
                                    autoComplete="family-name"
                                    maxLength={50}
                                    value={lastName}
                                    onChange={(e) => setLastName(e.target.value)}
                                />
                            </div>
                        </div>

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
                                autoComplete="new-password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                        </div>

                        <div className="flex-section">
                            <label htmlFor="passwordRetyped">Retype Password</label>
                            <input
                                id="passwordRetyped"
                                type="password"
                                autoComplete="new-password"
                                value={passwordRetyped}
                                onChange={(e) => setPasswordRetyped(e.target.value)}
                                required
                            />
                        </div>

                        <button type="submit" disabled={loading}>
                            {loading ? "Creating account..." : "Sign Up"}
                        </button>
                    </form>

                    {message && (
                        <div className="alert" role="alert">{message}</div>
                    )}

                    <p className="auth-switch">
                        Already have an account?{" "}
                        <Link to="/login" viewTransition>Sign In</Link>
                    </p>
                </section>
            </main>

            <Footer />
        </div>
    );
}