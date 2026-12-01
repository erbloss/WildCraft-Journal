import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getEntries, uploadJournalImages, updateEntry, deleteEntry } from "./journalService";
import defaultImage from "../../assets/images/leaf.png";
import JournalForm from "./components/JournalForm";
import ImageCarousel from "../../components/ui/ImageCarousel";
import { getEntryImageUrls } from "../../utils/entryImages";
import Header from "../../components/layout/Header";
import { useToast, useConfirm } from "../../components/ui/useFeedback";
import "../../styles/journal.css";

/*
This is for updating or deleting existing records
*/

// "2026-05-01" or "2026-05-01T00:00:00" -> local date string.
// built from the parts so a date-only value isn't read as UTC midnight and shown a day early
function formatEntryDate(value) {
    if (!value) return "";
    const [year, month, day] = value.split("T")[0].split("-").map(Number);
    return new Date(year, month - 1, day).toLocaleDateString();
}

// [label, value] pairs for the detail card.
// weather and latitude/longitude always show (with "Not recorded" when empty);
// the other fields are left out when empty
function detailRows(entry) {
    const notRecorded = <span className="entry-detail-empty">Not recorded</span>;
    const rows = [
        ["Type", entry.species_type],
        ["Date Found", formatEntryDate(entry.date)],
        ["Location", entry.location_name],
        ["Latitude", entry.latitude || notRecorded],
        ["Longitude", entry.longitude || notRecorded],
        ["Weather", entry.weather || notRecorded],
        ["Logged", entry.created_at && new Date(entry.created_at).toLocaleDateString()],
    ];
    return rows.filter(([, value]) => value);
}

export default function EditEntryPage() {
    const [entries, setEntries] = useState([]);
    // id picked from the dropdown; null until the user picks one
    const [pickedId, setPickedId] = useState(null);
    const [loading, setLoading] = useState(true);
    // whether the edit form is slid open below the entry card
    const [editing, setEditing] = useState(false);

    const { id } = useParams();

    // the dropdown choice wins; otherwise use the id from the URL (the dashboard's View / Edit button).
    // worked out on each render instead of copied into state, so it can't fall out of sync with entries
    const entry = entries.find((e) => e.id === (pickedId ?? id)) ?? null;
    const selectedId = entry?.id ?? "";

    const navigate = useNavigate();
    const toast = useToast();
    const confirm = useConfirm();

    // load user's entries
    useEffect(() => {
        async function loadEntries() {
            const { data, error } = await getEntries();
            if (!error) {
                setEntries(data);
            }
            setLoading(false);
        }
        loadEntries();
    }, []);

    // handle dropdown selection ("" is the placeholder, which clears the form)
    function handleSelect(e) {
        setPickedId(e.target.value);
        // a newly picked entry opens in view mode
        setEditing(false);
    }

    // handle updating an existing entry
    async function handleUpdate(formData) {
        // upload any newly added images, then combine with the saved ones the user kept
        const { publicUrls, error: uploadError } =
            await uploadJournalImages(formData.new_image_files, entry.user_id);

        if (uploadError) {
            console.error(uploadError);
            toast("Error uploading image. Please try again.", "error");
            return;
        }
        const imageUrls = [...formData.kept_image_urls, ...publicUrls];

        const { error } = await updateEntry(selectedId, {
            location_name: formData.location_name,
            latitude: formData.latitude,
            longitude: formData.longitude,
            date: formData.date,
            notes: formData.notes,
            weather: formData.weather,
            species_found: formData.species_found,
            image_urls: imageUrls,
            // first image doubles as the cover shown on journal cards
            image_url: imageUrls[0] ?? null,
        });

        if (error) {
            console.error(error);
            toast("Error updating entry. Please try again.", "error");
            return;
        }

        toast("Entry has been updated.");
        navigate("/dashboard", { replace: true, viewTransition: true });
    }

    // handle delete
    async function handleDelete() {
        const confirmed = await confirm({
            title: "Delete this entry?",
            message: "This journal entry will be permanently removed.",
            confirmText: "Delete",
        });
        if (!confirmed) {
            return;
        }

        const { error } = await deleteEntry(selectedId);
        if (error) {
            console.error(error);
            toast("Error deleting entry. Please try again.", "error");
            return;
        }

        toast("Entry deleted.");
        navigate("/dashboard", { replace: true, viewTransition: true });
    }

    return (
        <div>
            <Header title="Edit Entry" />

            <div className="container-centered">
                <select
                    value={selectedId}
                    onChange={handleSelect}
                    className="entries-dropdown"
                    disabled={loading}
                >
                    <option value="">
                        {loading ? "Loading entries..." : "Select a journal entry"}
                    </option>
                    {entries.map(entry => (
                        <option
                            key={entry.id}
                            value={entry.id}
                        >
                            {new Date(entry.created_at).toLocaleDateString()}
                            —{" "}{entry.species_found}
                        </option>
                    ))}
                </select>
            </div>

            {entry && (
                <div className="journal-form">

                    {/* read-only view of the saved entry: image on the left, details on the right */}
                    <article className="entry-detail-card">
                        <div className="entry-detail-media">
                            {/* key resets the carousel to the cover when a different entry is selected */}
                            <ImageCarousel
                                key={entry.id}
                                images={getEntryImageUrls(entry)}
                                fallback={defaultImage}
                                alt={entry.species_found}
                                className="entry-detail-carousel"
                                imgClassName="journal-img"
                            />
                        </div>

                        <div className="entry-detail-info">
                            <h2 className="entry-species">{entry.species_found}</h2>

                            <dl className="entry-detail-list">
                                {detailRows(entry).map(([label, value]) => (
                                    <div className="entry-detail-row" key={label}>
                                        <dt>{label}</dt>
                                        <dd>{value}</dd>
                                    </div>
                                ))}
                            </dl>

                            {entry.notes && (
                                <div className="entry-detail-notes">
                                    <h3>Notes</h3>
                                    <p>{entry.notes}</p>
                                </div>
                            )}
                        </div>
                    </article>

                    <div className="button-row">
                        <button
                            type="button"
                            className="button-secondary"
                            onClick={() => setEditing((open) => !open)}
                            aria-expanded={editing}
                            aria-controls="edit-entry-panel"
                        >
                            {editing ? "Close Editor" : "Edit Entry"}
                        </button>
                    </div>

                    {/* stays mounted so the form keeps its values; the grid-row trick
                        animates the height, and inert keeps hidden fields out of tab order */}
                    <div
                        id="edit-entry-panel"
                        className={`edit-entry-panel ${editing ? "is-open" : ""}`}
                        inert={!editing}
                    >
                        <div className="edit-entry-panel-inner">
                            <JournalForm
                                initialData={entry}
                                onSubmit={handleUpdate}
                                submitText="Update Entry"
                                showDelete={true}
                                onDelete={handleDelete}
                            />
                        </div>
                    </div>

                </div>
            )}
        </div>
    );
}