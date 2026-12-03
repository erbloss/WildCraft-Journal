import { supabase } from "@/lib/supabase";

/*
Database functions for the Supabase 'users' (profile) table.
    - id is the auth user's id (users.id -> auth.users.id), so each account has at most one profile row
    - profileData fields: first_name, last_name, birthday ("YYYY-MM-DD"), profile_pic (public image URL)
    - updated_at is set here on every save
*/

const PROFILE_PIC_BUCKET = "journal-images";

// only pass along the columns users are allowed to set; blank strings are saved as null
function toProfileRow(profileData) {
    const row = {};
    if (profileData.first_name !== undefined) row.first_name = profileData.first_name.trim() || null;
    if (profileData.last_name !== undefined) row.last_name = profileData.last_name.trim() || null;
    if (profileData.birthday !== undefined) row.birthday = profileData.birthday || null;
    if (profileData.profile_pic !== undefined) row.profile_pic = profileData.profile_pic || null;
    return row;
}

async function requireUser() {
    const { data: { user }, error } = await supabase.auth.getUser();
    if (error || !user) return { user: null, error: error ?? new Error("You're not signed in.") };
    return { user, error: null };
}

// the signed-in user's profile; data is null if they haven't saved one yet
export async function getProfile() {
    const { user, error: userError } = await requireUser();
    if (userError) return { data: null, error: userError };

    const { data, error } = await supabase
        .from("users")
        .select("*")
        .eq("id", user.id)
        .maybeSingle();

    if (error || data) return { data, error };

    // no profile yet: create it from any name given at sign-up
    const { first_name, last_name } = user.user_metadata ?? {};
    if (first_name || last_name) {
        return saveProfile({ first_name: first_name ?? "", last_name: last_name ?? "" });
    }

    return { data: null, error: null };
}

// creates the profile row the first time, updates it after that
export async function saveProfile(profileData) {
    const { user, error: userError } = await requireUser();
    if (userError) return { data: null, error: userError };

    const { data, error } = await supabase
        .from("users")
        .upsert({
            ...toProfileRow(profileData),
            id: user.id,
            updated_at: new Date().toISOString(),
        })
        .select()
        .single();

    return { data, error };
}

// uploads a new profile picture into the user's own folder and returns its public URL
export async function uploadProfilePic(file) {
    const { user, error: userError } = await requireUser();
    if (userError) return { publicUrl: null, error: userError };

    const fileExt = file.name.split(".").pop();
    const fileName = `${user.id}/profile/${Date.now()}-${crypto.randomUUID()}.${fileExt}`;

    const { error: uploadError } = await supabase.storage
        .from(PROFILE_PIC_BUCKET)
        .upload(fileName, file);

    if (uploadError) return { publicUrl: null, error: uploadError };

    const { data } = supabase.storage.from(PROFILE_PIC_BUCKET).getPublicUrl(fileName);
    return { publicUrl: data.publicUrl, error: null };
}

// how much the user has logged, for the profile summary
export async function getActivityCounts() {
    const { user, error: userError } = await requireUser();
    if (userError) return { entries: null, recipes: null, error: userError };

    const [entries, recipes] = await Promise.all([
        supabase.from("journal_entries").select("id", { count: "exact", head: true }).eq("user_id", user.id),
        supabase.from("recipes").select("id", { count: "exact", head: true }).eq("user_id", user.id),
    ]);

    return {
        entries: entries.count,
        recipes: recipes.count,
        error: entries.error ?? recipes.error,
    };
}
