import { useNavigate } from "react-router-dom";
import { createEntry, getUserID, uploadJournalImages } from "./journalService";
import PageDivider from "../../assets/images/page_divider2.png";
import JournalForm from "./components/JournalForm";
import { useToast } from "../../components/ui/useFeedback";

// Used to upload images and inserts a new record/entry into Supabase

export default function CreateEntryPage() {
    const navigate = useNavigate();
    const toast = useToast();

    // handle the submit button being clicked.  
    async function handleCreate(formData) {
        const user_id = await getUserID();

        // upload image files (up to 5)
        const { publicUrls, error } =
            await uploadJournalImages(formData.new_image_files, user_id);

        if (error) {
            console.error(error);
            toast("Error uploading image. Please try again.", "error");
            return;
        }

        // insert entry into database
        const { error: insertError } =
            await createEntry({
                location_name: formData.location_name,
                latitude: formData.latitude,
                longitude: formData.longitude,
                date: formData.date,
                notes: formData.notes,
                weather: formData.weather,
                species_found: formData.species_found,
                image_urls: publicUrls,
                // first image doubles as the cover shown on journal cards
                image_url: publicUrls[0] ?? null,
            });

        if (insertError) {
            console.error(insertError);
            toast("Error saving entry. Please try again.", "error");
            return;
        }

        toast("Journal entry created!");

        // go to dashboard of entries upon successful submission
        navigate("/dashboard", { replace: true, viewTransition: true });
    }


    return (
        <div className="container-centered">


            <div className="page-divider-container">
                <h1>Log a New Journal Entry</h1>
                <img
                    src={PageDivider}
                    alt="decorative page divider"
                ></img>
            </div>

            <JournalForm
                onSubmit={handleCreate}
                submitText="Create Entry"
            />
        </div >
    )
};
