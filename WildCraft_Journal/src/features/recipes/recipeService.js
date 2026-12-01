import { supabase } from "@/lib/supabase";

/*
Contains reusable database functions for the Supabase 'recipes' table
    - recipeData fields: title (required), url, have_made, notes
    - id, created_at, and user_id are set by the database / this service
*/

// only pass along the columns users are allowed to set
function toRecipeRow(recipeData) {
    const row = {};
    if (recipeData.title !== undefined) row.title = recipeData.title.trim();
    if (recipeData.url !== undefined) row.url = recipeData.url.trim() || null;
    if (recipeData.have_made !== undefined) row.have_made = recipeData.have_made;
    if (recipeData.notes !== undefined) row.notes = recipeData.notes.trim() || null;
    return row;
}

export async function createRecipe(recipeData) {
    const { data: { user } } = await supabase.auth.getUser();
    const { data, error } = await supabase
        .from("recipes")
        .insert([{
            ...toRecipeRow(recipeData),
            user_id: user.id
        }])
        .select()
        .single();

    return { data, error };
};

// get all of the current user's recipes, newest first
export async function getRecipes() {
    const { data: { user } } = await supabase.auth.getUser();
    const { data, error } = await supabase
        .from("recipes")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

    return { data, error };
};

export async function getRecipe(recipeID) {
    const { data: { user } } = await supabase.auth.getUser();
    const { data, error } = await supabase
        .from("recipes")
        .select("*")
        .eq("id", recipeID)
        .eq("user_id", user.id)
        .single();

    return { data, error };
};

export async function updateRecipe(recipeID, recipeData) {
    const { data: { user } } = await supabase.auth.getUser();
    const { data, error } = await supabase
        .from("recipes")
        .update(toRecipeRow(recipeData))
        .eq("id", recipeID)
        .eq("user_id", user.id)
        .select()
        .single();

    return { data, error };
};

// quick toggle for the 'have made' checkbox
export async function setHaveMade(recipeID, haveMade) {
    return updateRecipe(recipeID, { have_made: haveMade });
};

export async function deleteRecipe(recipeID) {
    const { data: { user } } = await supabase.auth.getUser();
    const { error } = await supabase
        .from("recipes")
        .delete()
        .eq("id", recipeID)
        .eq("user_id", user.id);

    return { error };
};
