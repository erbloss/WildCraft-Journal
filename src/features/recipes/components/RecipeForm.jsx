import { useState } from "react";
import "../../../styles/journal.css";

// This file is responsible for displaying recipe fields and validating input. It then returns the form data.
// Returned fields match the 'recipes' table: title, url, have_made, notes

export default function RecipeForm({
    initialData = null,
    onSubmit,
    submitText = "Save Recipe",
    loading = false,
    // for edit page to show delete button
    showDelete = false,
    onDelete,
}) {

    const [title, setTitle] = useState("");
    const [url, setUrl] = useState("");
    const [have_made, setHaveMade] = useState(false);
    const [notes, setNotes] = useState("");

    const [message, setMessage] = useState("");

    // fill form if in edit mode for existing recipe (re-fills whenever a different recipe is passed in)
    const [loadedData, setLoadedData] = useState(null);
    if (initialData && initialData !== loadedData) {
        setLoadedData(initialData);
        setTitle(initialData.title || "");
        setUrl(initialData.url || "");
        setHaveMade(initialData.have_made ?? false);
        setNotes(initialData.notes || "");
    }

    // handle the submit button being clicked.
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!title.trim()) {
            setMessage("Recipe title is required.");
            return;
        }
        setMessage("");

        // return form data
        await onSubmit({
            title,
            url,
            have_made,
            notes,
        });
    }


    return (
        <div>
            <form onSubmit={handleSubmit} className="flex-container">

                {/* New form section **************************** */}
                <div className="flex-section">

                    <label htmlFor="recipe-title">Recipe Title*</label>
                    <input
                        id="recipe-title"
                        type="text"
                        placeholder="Wild garlic pesto, chanterelle risotto, etc."
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        required
                    />

                    <label htmlFor="recipe-url">Recipe Link</label>
                    <input
                        id="recipe-url"
                        type="url"
                        placeholder="https://..."
                        value={url}
                        onChange={(e) => setUrl(e.target.value)}
                    />

                    <label className="checkbox-row" htmlFor="recipe-have-made">
                        <input
                            id="recipe-have-made"
                            type="checkbox"
                            checked={have_made}
                            onChange={(e) => setHaveMade(e.target.checked)}
                        />
                        I have made this recipe
                    </label>
                </div>

                {/* New form section **************************** */}
                <div className="flex-section">
                    <label htmlFor="recipe-notes">Notes</label>
                    <textarea
                        id="recipe-notes"
                        placeholder="Ingredients foraged, substitutions, how it turned out ..."
                        rows={5}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                    />

                    {message && <p className="form-message">{message}</p>}

                    <div className="button-row flex-section">
                        <button
                            type="submit"
                            disabled={loading}
                        >
                            {loading ? "Saving..." : submitText}
                        </button>

                        {showDelete && (
                            <button
                                type="button"
                                onClick={onDelete}
                                className="delete-btn button-secondary"
                            > Delete Recipe
                            </button>
                        )}
                    </div>
                </div>
            </form>

            <p style={{ padding: `0 0 0 20px`, color: `white` }}>
                <small>* required field</small></p>

        </div>
    );
}
