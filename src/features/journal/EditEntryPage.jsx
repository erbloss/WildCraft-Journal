import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getEntries, uploadJournalImages, updateEntry, deleteEntry } from "./journalService";
import defaultImage from "../../assets/images/leaf.png";
import JournalForm from "./components/JournalForm";
import ImageCarousel from "../../components/ui/ImageCarousel";
import { getEntryImageUrls } from "../../utils/entryImages";
import PageDivider from "../../assets/images/page_divider2.png";
import { useToast, useConfirm } from "../../components/ui/useFeedback";
import "../../styles/journal.css";

/* 
This is for updating or deleting existing records
*/

export default function EditEntryPage() {
    const [entries, setEntries] = useState([]);
    // id picked from the dropdown; null until the user picks one
    const [pickedId, setPickedId] = useState(null);
    const [loading, setLoading] = useState(true);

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
            <h1>Edit An Entry</h1>
            <div className="page-divider-container">
                <img
                    src={PageDivider}
                    alt="decorative page divider"
                ></img>
            </div>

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
                    <div className="journal-img-container">
                        {/* key resets the carousel to the cover when a different entry is selected */}
                        <ImageCarousel
                            key={entry.id}
                            images={getEntryImageUrls(entry)}
                            fallback={defaultImage}
                            alt={entry.species_found}
                            className="edit-entry-carousel"
                            imgClassName="journal-img"
                        />
                    </div>
                    <h2 className="entry-species text-centered green-backer">
                        <strong>{entry.species_found}</strong></h2>


                    <JournalForm
                        initialData={entry}
                        onSubmit={handleUpdate}
                        submitText="Update Entry"
                        showDelete={true}
                        onDelete={handleDelete}
                    />

                </div>
            )}
        </div>
    );
}