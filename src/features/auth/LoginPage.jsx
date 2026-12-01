import { useState } from "react";
import { signIn } from "./authService.js";
import { Link, useNavigate } from "react-router-dom";

import Navbar from "../../components/layout/Navbar.jsx";
import Footer from "../../components/layout/Footer.jsx";
import { useToast } from "../../components/ui/useFeedback";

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
        <div>

            <Navbar />

            <div className="container mt-5">
                <h1>Sign In</h1>
                <h3 className="text-centered">We're happy to see you back!</h3>
                <form className="bordered-form" onSubmit={handleSubmit}>
                    <div className="flex-container orange-backer">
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
                                placeholder="Password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            className="btn btn-success w-100"
                            disabled={loading}
                        >
                            {loading ? "Loading..." : "Sign In"}
                        </button>
                    </div>
                </form>

                <p className="mt-3 text-centered">
                    Don't have an account?{" "}
                    <Link to="/signup" viewTransition>Sign Up</Link>
                </p>

                {message && (
                    <div className={`alert text-centered ${message.startsWith("Error") ? "alert-danger" : "alert-success"}`}>
                        {message}
                    </div>
                )}
            </div>

            <Footer />

        </div>
    );
}