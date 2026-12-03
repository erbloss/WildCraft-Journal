import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { changePassword, deleteAccount } from "../auth/authService";
import { useToast, useConfirm } from "../../components/ui/useFeedback";

// Matches Supabase's default minimum password length.
const MIN_PASSWORD_LENGTH = 6;

export default function SecuritySettings() {
    const toast = useToast();
    const confirm = useConfirm();
    const navigate = useNavigate();
    const [deleting, setDeleting] = useState(false);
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

    async function handleDeleteAccount() {
        const ok = await confirm({
            title: "Delete your account?",
            message: "This permanently deletes your account, journal entries, recipes, and photos. It can't be undone.",
            confirmText: "Delete account",
        });
        if (!ok) return;

        setDeleting(true);
        const { error } = await deleteAccount();
        setDeleting(false);

        if (error) {
            toast("Couldn't delete your account. Please try again.", "error");
            console.error(error);
            return;
        }

        toast("Your account has been deleted.");
        navigate("/login", { replace: true, viewTransition: true });
    }

    return (
        <section className="settings-section">
            <h2>Security</h2>
            <h3>Change Password</h3>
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

            <div className="delete-account">
                <h3>Delete account</h3>
                <p className="settings-intro">
                    Permanently remove your account and everything you've saved.
                </p>
                <button
                    type="button"
                    className="delete-account-button"
                    onClick={handleDeleteAccount}
                    disabled={deleting}
                >
                    {deleting ? "Deleting..." : "Delete account"}
                </button>
            </div>
        </section>
    );
}
