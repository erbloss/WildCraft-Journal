import { useState } from "react";
import { changePassword } from "../auth/authService";
import { useToast } from "../../components/ui/useFeedback";

// Matches Supabase's default minimum password length.
const MIN_PASSWORD_LENGTH = 6;

export default function SecuritySettings() {
    const toast = useToast();
    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleSubmit(e) {
        e.preventDefault();
        setMessage("");

        if (newPassword.length < MIN_PASSWORD_LENGTH) {
            setMessage(`New password must be at least ${MIN_PASSWORD_LENGTH} characters.`);
            return;
        }
        if (newPassword !== confirmPassword) {
            setMessage("New passwords do not match.");
            return;
        }
        if (newPassword === currentPassword) {
            setMessage("New password must be different from your current one.");
            return;
        }

        setLoading(true);
        const { error } = await changePassword(currentPassword, newPassword);
        setLoading(false);

        if (error) {
            setMessage(error.message);
            return;
        }

        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
        toast("Password updated.");
    }

    return (
        <section className="settings-section">
            <h2>Security</h2>
            <p className="settings-intro">Change the password you use to sign in.</p>

            <form className="settings-form" onSubmit={handleSubmit}>
                <div className="flex-section">
                    <label htmlFor="current-password">Current password</label>
                    <input
                        id="current-password"
                        type="password"
                        autoComplete="current-password"
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        required
                    />

                    <label htmlFor="new-password">New password</label>
                    <input
                        id="new-password"
                        type="password"
                        autoComplete="new-password"
                        minLength={MIN_PASSWORD_LENGTH}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        required
                    />

                    <label htmlFor="confirm-password">Confirm new password</label>
                    <input
                        id="confirm-password"
                        type="password"
                        autoComplete="new-password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        required
                    />

                    <button type="submit" disabled={loading}>
                        {loading ? "Saving..." : "Update password"}
                    </button>
                </div>
            </form>

            {message && (
                <div className="alert mt-10" role="alert">{message}</div>
            )}
        </section>
    );
}
