import { useState } from "react";
import { signOut } from "./authService.js";
import { useNavigate } from "react-router-dom";
import { useToast } from "../../components/ui/useFeedback";
import Header from "../../components/layout/Header.jsx";

export default function SignoutPage() {
    const toast = useToast();
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    async function handleSubmit(e) {
        e.preventDefault();
        setMessage("");
        setLoading(true);

        const { error } = await signOut();

        setLoading(false);

        if (error) {
            setMessage(`Error: ${error.message}`);
        } else {
            toast("Successfully signed out.");

            // go to login page upon successful submission
            navigate("/login", { replace: true, viewTransition: true });
        }
    };

    return (

        <div className="container-centered">
            <h1><small>
                Are you sure you want to leave?</small></h1>

            <form onSubmit={handleSubmit} className="button-row">
                <button
                    type="submit"
                    className="button-secondary"
                    disabled={loading}
                >
                    {loading ? "Loading..." : "Sign Out"}
                </button>
            </form>

            <div>
                {message && (
                    <div className={`alert mt-3 ${message.startsWith("Error") ? "alert-danger" : "alert-success"}`}>
                        {message}
                    </div>
                )}
            </div>
        </div>
    );
}