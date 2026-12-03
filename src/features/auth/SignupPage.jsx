import { useState } from "react";
import { signUp } from "./authService.js";
import { Link, useNavigate } from "react-router-dom";

import Navbar from "../../components/layout/Navbar.jsx";
import Footer from "../../components/layout/Footer.jsx";
import { useToast } from "../../components/ui/useFeedback";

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
        <div>
            <Navbar />
            <div className="container mt-5">
                <h1 >Welcome to WildCraft!</h1>
                <h3 className="text-centered">Create an account here to begin your journaling journey.</h3>

                <form
                    className="bordered-form"
                    onSubmit={handleSubmit}>
                    <div className="flex-container orange-backer">
                        <div className="flex-section">
                            <label htmlFor="firstName">First Name <small>(optional)</small></label>
                            <input
                                id="firstName"
                                type="text"
                                className="form-control"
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
                                className="form-control"
                                autoComplete="family-name"
                                maxLength={50}
                                value={lastName}
                                onChange={(e) => setLastName(e.target.value)}
                            />
                        </div>

                        <div className="flex-section">
                            <label htmlFor="email">Email</label>
                            <input
                                id="email"
                                type="email"
                                className="form-control"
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
                                className="form-control"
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
                                className="form-control"
                                value={passwordRetyped}
                                onChange={(e) => setPasswordRetyped(e.target.value)}
                                required
                            />

                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                        >
                            {loading ? "Loading..." : "Sign Up"}
                        </button>
                    </div>
                </form >

                <p className="mt-3 text-centered">
                    Already have an account?{" "}
                    <Link to="/login" viewTransition>Sign In</Link>
                </p>

                {
                    message && (
                        <div className={`alert text-centered ${message.startsWith("Error") ? "alert-danger" : "alert-success"}`}>
                            {message}
                        </div>
                    )
                }
            </div >
            <Footer />
        </div >
    );
}