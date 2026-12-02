import { useEffect, useState } from "react";
import { getCurrentUser } from "../auth/authService";

// Read-only summary of the signed-in account.

function formatDate(value) {
    if (!value) return "—";
    return new Date(value).toLocaleDateString(undefined, {
        year: "numeric",
        month: "long",
        day: "numeric",
    });
}

export default function ProfileSettings() {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState("");

    useEffect(() => {
        let ignore = false;

        getCurrentUser().then(({ user, error }) => {
            if (ignore) return;
            if (error) setMessage(`Error: ${error.message}`);
            setUser(user);
            setLoading(false);
        });

        // skip the update if the user switched tabs before the request finished
        return () => { ignore = true; };
    }, []);

    return (
        <section className="settings-section">
            <h2>Profile</h2>
            <p className="settings-intro">Your account details.</p>

            {loading ? (
                <p className="settings-muted">Loading...</p>
            ) : (
                <dl className="settings-details">
                    <dt>Email</dt>
                    <dd>{user?.email ?? "—"}</dd>

                    <dt>Member since</dt>
                    <dd>{formatDate(user?.created_at)}</dd>

                    <dt>Last sign-in</dt>
                    <dd>{formatDate(user?.last_sign_in_at)}</dd>
                </dl>
            )}

            {message && <div className="alert mt-10">{message}</div>}
        </section>
    );
}
