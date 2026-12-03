import { useState, useEffect } from "react";
// journal.css holds the toolbar styles shared with the dashboard
import "../../styles/journal.css";
import "../../styles/recipes.css";
import RecipeForm from "./components/RecipeForm";
import { createRecipe, getRecipes, deleteRecipe } from "./recipeService";
import Skeleton, { SkeletonGroup } from "../../components/ui/Skeleton";
import { useConfirm } from "../../components/ui/useFeedback";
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
    const confirm = useConfirm();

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
    // animation state: id of the most recently added recipe (highlighted) and the recipe being removed
    const [addedId, setAddedId] = useState(null);
    const [removingId, setRemovingId] = useState(null);
    // text in the toolbar search box; filters the table by title, notes or link
    const [search, setSearch] = useState("");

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
        // add the new recipe to the top of the list (list is sorted newest first) and highlight it
        setRecipes([data, ...recipes]);
        setAddedId(data.id);
    }

    // handle the trashcan button in a recipe row
    async function handleDeleteRecipe(recipe) {
        const confirmed = await confirm({
            title: "Delete this recipe?",
            message: `"${recipe.title}" will be permanently removed.`,
            confirmText: "Delete",
        });
        if (!confirmed) {
            return;
        }
        setDeleteError("");

        const { error } = await deleteRecipe(recipe.id);
        if (error) {
            console.error(error);
            setDeleteError(`Error deleting recipe: ${error.message}`);
            return;
        }

        // play the fade-out animation; the row is removed from the list when it finishes (see handleRowAnimationEnd)
        setRemovingId(recipe.id);
    }

    function handleRowAnimationEnd(e, recipeID) {
        if (e.animationName === "row-removed") {
            setRecipes((prev) => prev.filter((r) => r.id !== recipeID));
            setRemovingId(null);
        }
    }

    // class for a table row based on its animation state
    function getRowClass(recipe, index) {
        if (recipe.id === removingId) return "row-removing";
        if (recipe.id === addedId) return "row-added";
        return index < 10 ? "fade-in-up" : "";
    }

    const query = search.trim().toLowerCase();
    const visibleRecipes = query
        ? recipes.filter((recipe) =>
            [recipe.title, recipe.notes, recipe.url]
                .some((field) => field?.toLowerCase().includes(query)))
        : recipes;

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

    return (
        <div className="container-centered mt-10">
            {/* same toolbar as the journal dashboard: search on the left, icon buttons on the right */}
            <div className="journal-toolbar recipe-toolbar">
                <div className="journal-search">
                    {/* magnifier */}
                    <svg className="journal-search-icon" viewBox="0 0 24 24" width="18" height="18"
                        fill="none" stroke="currentColor" strokeWidth="2"
                        strokeLinecap="round" aria-hidden="true">
                        <circle cx="11" cy="11" r="7" />
                        <path d="M20 20l-4-4" />
                    </svg>
                    <input
                        type="search"
                        aria-label="Search recipes"
                        placeholder="Search title, notes, link..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>

                <div className="journal-tools">
                    {/* opens / closes the new recipe form; the plus turns into an × while open */}
                    <button
                        type="button"
                        className={`journal-tool-button recipe-add-button ${formOpen ? "open" : ""}`}
                        onClick={() => setFormOpen(!formOpen)}
                        aria-expanded={formOpen}
                        aria-controls="new-recipe-form"
                        aria-label={formOpen ? "Close new recipe form" : "Add a recipe"}
                        title={formOpen ? "Close new recipe form" : "Add a recipe"}
                    >
                        <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor"
                            strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                            <path d="M12 5v14M5 12h14" />
                        </svg>
                    </button>
                </div>
            </div>

            <div className="new-recipe-container mt-10">
                {/* animated open/close. Kept mounted so typed input isn't lost when collapsed;
                    'inert' stops keyboard users tabbing into the form while it is closed */}
                <div
                    id="new-recipe-form"
                    className={`collapsible ${formOpen ? "open" : ""}`}
                    inert={!formOpen}
                >
                    <div className="collapsible-inner">
                        <RecipeForm
                            key={formKey}
                            onSubmit={handleSaveRecipe}
                            loading={saving}
                        />
                        {message && <p className="form-message">{message}</p>}
                    </div>
                </div>
            </div>

            {/* panel styled like the home page sections: small label, heading, then content */}
            <section className="existing-recipes" aria-labelledby="recipes-heading">
                <div className="recipes-heading-row">
                    <div>
                        <p className="recipes-label">Recipes</p>
                        <h2 id="recipes-heading">From forest to kitchen</h2>
                    </div>
                    {!loading && recipes.length > 0 && (
                        <span className="recipes-count">
                            {recipes.length} {recipes.length === 1 ? "recipe" : "recipes"}
                        </span>
                    )}
                </div>

                {loadError && <p className="form-message">{loadError}</p>}
                {deleteError && <p className="form-message">{deleteError}</p>}

                {/* skeleton rows while recipes load */}
                {loading && (
                    <SkeletonGroup label="Loading your recipes..." className="recipe-skeleton">
                        {[0, 1, 2, 3].map((i) => (
                            <div className="recipe-skeleton-row" key={i}>
                                <Skeleton variant="line" width="30%" />
                                <Skeleton variant="line" width="20%" />
                                <Skeleton variant="line" width="15%" />
                                <Skeleton variant="line" width="25%" />
                            </div>
                        ))}
                    </SkeletonGroup>
                )}

                {!loading && !loadError && recipes.length === 0 && (
                    <p className="form-message fade-in-up">No recipes yet. Use the + button above to add your first one!</p>
                )}

                {!loading && recipes.length > 0 && visibleRecipes.length === 0 && (
                    <p className="form-message fade-in-up">No recipes match "{search.trim()}".</p>
                )}

                {!loading && visibleRecipes.length > 0 && (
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
                            {visibleRecipes.map((recipe, index) => (
                                <tr
                                    key={recipe.id}
                                    className={getRowClass(recipe, index)}
                                    style={{ "--i": Math.min(index, 10) }}
                                    onAnimationEnd={(e) => handleRowAnimationEnd(e, recipe.id)}
                                >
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
                                            <span className="recipe-made-badge" role="img" aria-label="Made">✓</span>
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
            </section>

        </div>
    )
}
