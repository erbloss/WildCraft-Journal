import { useState, useEffect } from "react";
import "../../styles/styles.css";
import RecipeForm from "./components/RecipeForm";
import { createRecipe, getRecipes, deleteRecipe } from "./recipeService";
import PageDivider from "../../assets/images/page_divider2.png";
import trashIcon from "../../assets/icons/trashcan.png";

const NOTES_PREVIEW_LENGTH = 50;

// shorten notes to the preview length, adding an ellipsis if they were cut off
function truncateNotes(notes) {
    if (!notes) return "";
    return notes.length > NOTES_PREVIEW_LENGTH
        ? `${notes.slice(0, NOTES_PREVIEW_LENGTH).trimEnd()}…`
        : notes;
}

// show just the website name (e.g. "allrecipes.com") instead of the full URL
function getLinkLabel(url) {
    try {
        return new URL(url).hostname.replace(/^www\./, "");
    } catch {
        return url;
    }
}

// title case: capitalize the first letter of each word and lowercase the rest
// e.g. "SautEEd fiddlehead" -> "Sauteed Fiddlehead"
function toTitleCase(text) {
    return text
        .toLowerCase()
        .replace(/(^|\s)(\S)/g, (match, space, letter) => space + letter.toUpperCase());
}

function formatDate(timestamp) {
    return new Date(timestamp).toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
    });
}

export default function Recipes() {

    // controls whether the new recipe form is expanded or collapsed (collapsed by default)
    const [formOpen, setFormOpen] = useState(false);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");
    const [recipes, setRecipes] = useState([]);
    const [loadError, setLoadError] = useState("");
    const [deleteError, setDeleteError] = useState("");
    // changing this key remounts RecipeForm, which clears its fields after a successful save
    const [formKey, setFormKey] = useState(0);

    async function handleSaveRecipe(formData) {
        setSaving(true);
        setMessage("");

        // format the title before saving so the database and the table match
        const { data, error } = await createRecipe({
            ...formData,
            title: toTitleCase(formData.title),
        });

        setSaving(false);
        if (error) {
            console.error(error);
            setMessage(`Error saving recipe: ${error.message}`);
            return;
        }
        setFormKey(formKey + 1);
        // add the new recipe to the top of the list (list is sorted newest first)
        setRecipes([data, ...recipes]);
    }

    // handle the trashcan button in a recipe row
    async function handleDeleteRecipe(recipe) {
        if (!window.confirm(`Delete "${recipe.title}"?`)) {
            return;
        }
        setDeleteError("");

        const { error } = await deleteRecipe(recipe.id);
        if (error) {
            console.error(error);
            setDeleteError(`Error deleting recipe: ${error.message}`);
            return;
        }

        setRecipes(recipes.filter((r) => r.id !== recipe.id));
    }

    useEffect(() => {
        async function loadRecipes() {
            const { data, error } = await getRecipes();
            if (error) {
                console.error(error);
                setLoadError("Unable to load your recipes.");
            } else {
                setRecipes(data);
            }
            setLoading(false);
        }
        loadRecipes();
    }, []);

    if (loading) {
        return <h2>Loading...</h2>;
    }
    return (
        <div className="container-centered">
            <div className="header-container">
                <h1>Recipes</h1>
                <div className="page-divider-container">
                    <img
                        src={PageDivider}
                        alt="decorative page divider"
                    ></img>
                </div>
            </div>

            <div className="new-recipe-container">
                <h2>
                    <button
                        type="button"
                        className="collapse-toggle"
                        onClick={() => setFormOpen(!formOpen)}
                        aria-expanded={formOpen}
                        aria-controls="new-recipe-form"
                    >
                        <span className="collapse-icon" aria-hidden="true">{formOpen ? "−" : "+"}</span>
                        Add a New Recipe
                    </button>
                </h2>

                {/* hidden instead of removed so typed input isn't lost when collapsed */}
                <div id="new-recipe-form" hidden={!formOpen}>
                    <RecipeForm
                        key={formKey}
                        onSubmit={handleSaveRecipe}
                        loading={saving}
                    />
                    {message && <p className="form-message">{message}</p>}
                </div>
            </div>

            <div className="existing-recipes">
                {loadError && <p className="form-message">{loadError}</p>}
                {deleteError && <p className="form-message">{deleteError}</p>}

                {!loadError && recipes.length === 0 && (
                    <p className="form-message">No recipes yet. Add your first one above!</p>
                )}

                {recipes.length > 0 && (
                    <table className="recipe-table">
                        <thead>
                            <tr>
                                <th scope="col">Title</th>
                                <th scope="col">Link</th>
                                <th scope="col">Made</th>
                                <th scope="col">Date Added</th>
                                <th scope="col">Notes</th>
                                <th scope="col"><span className="visually-hidden">Delete</span></th>
                            </tr>
                        </thead>
                        <tbody>
                            {recipes.map((recipe) => (
                                <tr key={recipe.id}>
                                    <td className="recipe-title">{recipe.title}</td>
                                    <td>
                                        {recipe.url ? (
                                            <a href={recipe.url} target="_blank" rel="noreferrer">
                                                {getLinkLabel(recipe.url)}
                                            </a>
                                        ) : (
                                            "—"
                                        )}
                                    </td>
                                    {/* check mark if the user has made this recipe, blank if not */}
                                    <td className="recipe-made">
                                        {recipe.have_made && (
                                            <span role="img" aria-label="Made">✓</span>
                                        )}
                                    </td>
                                    <td className="recipe-date">{formatDate(recipe.created_at)}</td>
                                    {/* full notes shown on hover */}
                                    <td title={recipe.notes || ""}>{truncateNotes(recipe.notes)}</td>
                                    <td className="recipe-delete">
                                        <button
                                            type="button"
                                            className="icon-button"
                                            onClick={() => handleDeleteRecipe(recipe)}
                                            aria-label={`Delete ${recipe.title}`}
                                            title="Delete recipe"
                                        >
                                            <img src={trashIcon} alt="" />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

        </div>
    )
}
