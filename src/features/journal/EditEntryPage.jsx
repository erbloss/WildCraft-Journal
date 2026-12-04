import { useState, useEffect } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { getEntry, uploadJournalImages, updateEntry, deleteEntry } from "./journalService";
import defaultImage from "../../assets/images/leaf.png";
import JournalForm from "./components/JournalForm";
import ImageCarousel from "../../components/ui/ImageCarousel";
import { getEntryImageUrls } from "../../utils/entryImages";
import { useToast, useConfirm } from "../../components/ui/useFeedback";
import "../../styles/journal.css";

/*
Shows one journal entry (the id in the URL, from the dashboard's View / Edit button)
and lets the user update or delete it.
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
    const { id } = useParams();
    const [entry, setEntry] = useState(null);
    const [loading, setLoading] = useState(true);
    // whether the edit form is slid open below the entry card
    const [editing, setEditing] = useState(false);

    const navigate = useNavigate();
    const toast = useToast();
    const confirm = useConfirm();

    // load the entry named in the URL
    useEffect(() => {
        async function loadEntry() {
            const { data, error } = await getEntry(id);
            if (error) {
                console.error(error);
            }
            setEntry(data ?? null);
            setLoading(false);
        }
        loadEntry();
    }, [id]);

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

        const { error } = await updateEntry(entry.id, {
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

        const { error } = await deleteEntry(entry.id);
        if (error) {
            console.error(error);
            toast("Error deleting entry. Please try again.", "error");
            return;
        }

        toast("Entry deleted.");
        navigate("/dashboard", { replace: true, viewTransition: true });
    }

    return (
        <div className="mt-10">

            {loading && (
                <p className="text-centered entry-status" role="status">Loading entry...</p>
            )}

            {/* bad or deleted id in the URL */}
            {!loading && !entry && (
                <div className="text-centered entry-status">
                    <p>This journal entry couldn't be found.</p>
                    <Link to="/dashboard" viewTransition className="button">Back to Journal</Link>
                </div>
            )}

            {entry && (
                <div className="journal-form">

                    {/* read-only view of the saved entry: image on the left, details on the right */}
                    <article className="entry-detail-card">
                        <div className="entry-detail-media">
                            <ImageCarousel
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

                            {/* edit / delete icons, pinned to the bottom right of the card */}
                            <div className="entry-detail-actions">
                                <button
                                    type="button"
                                    className={`icon-button entry-action-button ${editing ? "is-active" : ""}`}
                                    onClick={() => setEditing((open) => !open)}
                                    aria-expanded={editing}
                                    aria-controls="edit-entry-panel"
                                    aria-label={editing ? "Close editor" : "Edit entry"}
                                    title={editing ? "Close editor" : "Edit entry"}
                                >
                                    {/* pencil */}
                                    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor"
                                        strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                        <path d="M17 3a2.85 2.85 0 0 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
                                        <path d="m15 5 4 4" />
                                    </svg>
                                </button>

                                <button
                                    type="button"
                                    className="icon-button entry-action-button"
                                    onClick={() => handleDelete()}
                                    aria-label="Delete entry"
                                    title="Delete entry"
                                >
                                    {/* trashcan */}
                                    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor"
                                        strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                        <path d="M3 6h18" />
                                        <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                                        <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                                        <path d="M10 11v6M14 11v6" />
                                    </svg>
                                </button>
                            </div>
                        </div>
                    </article>

                    <div className="button-col">
                        <button
                            type="button"
                            className="button-secondary button-with-icon"
                            onClick={() => navigate("/dashboard", { viewTransition: true })}
                        >
                            {/* return arrow */}
                            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor"
                                strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                <path d="M9 14 4 9l5-5" />
                                <path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" />
                            </svg>
                            Back to Journal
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

                </div >
            )
            }
        </div >
    );
}