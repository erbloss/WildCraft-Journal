import { useEffect, useState } from "react";
import { getCurrentUser } from "../auth/authService";
import { getProfile, saveProfile, uploadProfilePic, getActivityCounts } from "./settingsService";
import { useToast } from "../../components/ui/useFeedback";

// Profile card for the signed-in user, with a collapsible form to edit it.
// Account details (email, dates) come from Supabase auth; name, birthday, and picture from the 'users' table.

const MAX_PIC_MB = 5;

const EMPTY_FORM = { first_name: "", last_name: "", birthday: "" };

function formatDate(value) {
    if (!value) return "—";
    // a bare "YYYY-MM-DD" (the birthday column) would be read as UTC midnight and can show the day before,
    // so build it as a local date instead
    const date = /^\d{4}-\d{2}-\d{2}$/.test(value)
        ? new Date(...value.split("-").map((n, i) => (i === 1 ? Number(n) - 1 : Number(n))))
        : new Date(value);
    return date.toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });
}

// today as "YYYY-MM-DD" in the user's time zone (toISOString would give the UTC date)
function localToday() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function toForm(profile) {
    return {
        first_name: profile?.first_name ?? "",
        last_name: profile?.last_name ?? "",
        birthday: profile?.birthday ?? "",
    };
}

// uses email as profile pic initial if no name is given
function initials(profile, email) {
    const fromName = `${profile?.first_name?.[0] ?? ""}${profile?.last_name?.[0] ?? ""}`;
    return (fromName || email?.[0] || "?").toUpperCase();
}

function Avatar({ src, fallback, size = "lg" }) {
    return src ? (
        <img className={`profile-avatar ${size}`} src={src} alt="Profile picture" />
    ) : (
        <div className={`profile-avatar ${size} placeholder`} aria-hidden="true">{fallback}</div>
    );
}

export default function ProfileSettings() {
    const toast = useToast();

    const [user, setUser] = useState(null);
    const [profile, setProfile] = useState(null);
    const [counts, setCounts] = useState({ entries: null, recipes: null });
    const [loading, setLoading] = useState(true);

    const [editing, setEditing] = useState(false);
    const [form, setForm] = useState(EMPTY_FORM);
    const [picFile, setPicFile] = useState(null);
    const [picPreview, setPicPreview] = useState(null);
    const [removePic, setRemovePic] = useState(false);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");

    useEffect(() => {
        let ignore = false;

        Promise.all([getCurrentUser(), getProfile(), getActivityCounts()]).then(
            ([userResult, profileResult, countResult]) => {
                if (ignore) return;
                const error = userResult.error ?? profileResult.error;
                if (error) setMessage(`Error: ${error.message}`);
                setUser(userResult.user);
                setProfile(profileResult.data);
                setCounts(countResult);
                setLoading(false);
            }
        );

        // skip the update if the user switched tabs before the request finished
        return () => { ignore = true; };
    }, []);

    // free the preview's object URL when it's replaced or the panel closes
    useEffect(() => {
        if (!picPreview) return;
        return () => URL.revokeObjectURL(picPreview);
    }, [picPreview]);

    function openEditor() {
        setForm(toForm(profile));
        setPicFile(null);
        setPicPreview(null);
        setRemovePic(false);
        setMessage("");
        setEditing(true);
    }

    function closeEditor() {
        setEditing(false);
        setPicFile(null);
        setPicPreview(null);
        setMessage("");
    }

    function handleChange(e) {
        setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    }

    function handlePicChange(e) {
        const file = e.target.files?.[0];
        e.target.value = ""; // lets the same file be picked again after removing it
        if (!file) return;

        if (!file.type.startsWith("image/")) {
            setMessage("Profile picture must be an image file.");
            return;
        }
        if (file.size > MAX_PIC_MB * 1024 * 1024) {
            setMessage(`Profile picture must be under ${MAX_PIC_MB} MB.`);
            return;
        }

        setMessage("");
        setPicFile(file);
        setPicPreview(URL.createObjectURL(file));
        setRemovePic(false);
    }

    function handleRemovePic() {
        setPicFile(null);
        setPicPreview(null);
        setRemovePic(true);
    }

    async function handleSubmit(e) {
        e.preventDefault();
        setMessage("");

        const today = localToday();
        if (form.birthday && form.birthday > today) {
            setMessage("Birthday can't be in the future.");
            return;
        }

        setSaving(true);

        let profile_pic = removePic ? null : profile?.profile_pic ?? null;
        if (picFile) {
            const { publicUrl, error } = await uploadProfilePic(picFile);
            if (error) {
                setSaving(false);
                console.error(error);
                setMessage("Couldn't upload your profile picture. Please try again.");
                return;
            }
            profile_pic = publicUrl;
        }

        const { data, error } = await saveProfile({ ...form, profile_pic });
        setSaving(false);

        if (error) {
            console.error(error);
            setMessage(`Error: ${error.message}`);
            return;
        }

        setProfile(data);
        closeEditor();
        toast("Profile updated.");
    }

    if (loading) {
        return (
            <section className="settings-section">
                <h2>Profile</h2>
                <p className="settings-muted">Loading...</p>
            </section>
        );
    }

    const fullName = [profile?.first_name, profile?.last_name].filter(Boolean).join(" ");
    const editorPic = picPreview ?? (removePic ? null : profile?.profile_pic);

    return (
        <section className="settings-section">
            <h2>Profile</h2>
            <p className="settings-intro">Your account details.</p>

            {/* read-only profile card */}
            <div className="profile-card">
                <Avatar src={profile?.profile_pic} fallback={initials(profile, user?.email)} />

                <div className="profile-card-body">
                    <h3 className="profile-name">{fullName || "Add your name"}</h3>
                    <p className="settings-muted profile-email">{user?.email ?? "—"}</p>

                    <ul className="profile-stats">
                        <li><strong>{counts.entries ?? "—"}</strong> journal entries</li>
                        <li><strong>{counts.recipes ?? "—"}</strong> recipes</li>
                    </ul>
                </div>
            </div>

            <dl className="settings-details">
                <dt>Birthday</dt>
                <dd>{formatDate(profile?.birthday)}</dd>

                <dt>Member since</dt>
                <dd>{formatDate(user?.created_at)}</dd>

                <dt>Last sign-in</dt>
                <dd>{formatDate(user?.last_sign_in_at)}</dd>

                {profile?.updated_at && (
                    <>
                        <dt>Profile updated</dt>
                        <dd>{formatDate(profile.updated_at)}</dd>
                    </>
                )}
            </dl>

            {!editing && (
                <button type="button" className="profile-edit-toggle" onClick={openEditor}>
                    {profile ? "Edit profile" : "Set up profile"}
                </button>
            )}

            {/* collapsible edit form */}
            {editing && (
                <form className="settings-form profile-form" onSubmit={handleSubmit}>
                    <h3>Edit profile</h3>

                    <div className="profile-pic-editor">
                        <input
                            id="profile-pic"
                            type="file"
                            accept="image/*"
                            className="profile-pic-input"
                            aria-label={editorPic ? "Change profile picture" : "Upload profile picture"}
                            onChange={handlePicChange}
                        />
                        {/* clicking the avatar opens the file picker; the pencil badge shows it's editable */}
                        <label
                            htmlFor="profile-pic"
                            className="profile-pic-trigger"
                            title={editorPic ? "Change picture" : "Upload picture"}
                        >
                            <Avatar src={editorPic} fallback={initials({ ...profile, ...form }, user?.email)} size="md" />
                            <span className="profile-pic-badge" aria-hidden="true">
                                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor"
                                    strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M12 20h9" />
                                    <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
                                </svg>
                            </span>
                        </label>
                        {editorPic && (
                            <button type="button" className="profile-pic-remove" onClick={handleRemovePic}>
                                Remove
                            </button>
                        )}
                    </div>

                    <div className="flex-section">
                        <label htmlFor="first-name">First name</label>
                        <input
                            id="first-name"
                            name="first_name"
                            type="text"
                            autoComplete="given-name"
                            maxLength={50}
                            value={form.first_name}
                            onChange={handleChange}
                        />

                        <label htmlFor="last-name">Last name</label>
                        <input
                            id="last-name"
                            name="last_name"
                            type="text"
                            autoComplete="family-name"
                            maxLength={50}
                            value={form.last_name}
                            onChange={handleChange}
                        />

                        <label htmlFor="birthday">Birthday</label>
                        <input
                            id="birthday"
                            name="birthday"
                            type="date"
                            autoComplete="bday"
                            max={localToday()}
                            value={form.birthday}
                            onChange={handleChange}
                        />

                        <div className="profile-form-actions">
                            <button type="submit" disabled={saving}>
                                {saving ? "Saving..." : "Save profile"}
                            </button>
                            <button type="button" className="profile-cancel" onClick={closeEditor} disabled={saving}>
                                Cancel
                            </button>
                        </div>
                    </div>
                </form>
            )}

            {message && <div className="alert mt-10" role="alert">{message}</div>}
        </section>
    );
}
