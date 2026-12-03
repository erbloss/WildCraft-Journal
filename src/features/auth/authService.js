import { supabase } from "@/lib/supabase";

// first/last name are optional; they're stored on the auth user's metadata so they survive
// until the profile row is created (see getProfile in settingsService.js)
export async function signUp(email, password, { firstName = "", lastName = "" } = {}) {
    const result = await supabase.auth.signUp({
        email,
        password,
        options: {
            data: {
                first_name: firstName.trim() || null,
                last_name: lastName.trim() || null,
            },
        },
    });

    // if Supabase signed them straight in (email confirmation off), create the profile row now
    if (!result.error && result.data.session && (firstName.trim() || lastName.trim())) {
        const { error } = await supabase.from("users").upsert({
            id: result.data.user.id,
            first_name: firstName.trim() || null,
            last_name: lastName.trim() || null,
            updated_at: new Date().toISOString(),
        });
        // not fatal: getProfile will create it from the metadata later
        if (error) console.error(error);
    }

    return result;
}

export async function signIn(email, password) {
    return await supabase.auth.signInWithPassword({
        email, password,
    });
}

export async function getCurrentUser() {
    const { data: { user }, error } = await supabase.auth.getUser();
    return { user, error };
}

// Checks the current password first, so someone at an unlocked, signed-in
// computer can't change the password without knowing it.
export async function changePassword(currentPassword, newPassword) {
    const { user, error: userError } = await getCurrentUser();
    if (userError || !user) {
        return { error: userError ?? new Error("You're not signed in.") };
    }

    const { error: verifyError } = await supabase.auth.signInWithPassword({
        email: user.email,
        password: currentPassword,
    });
    if (verifyError) {
        return { error: new Error("Current password is incorrect.") };
    }

    return await supabase.auth.updateUser({ password: newPassword });
}

// Permanently deletes the signed-in user's account and everything they've saved.
// The browser can't delete an auth user directly, so the rows and the auth user are removed by the
// 'delete_user' database function (supabase/delete_user.sql), which only ever acts on the caller.
export async function deleteAccount() {
    const { user, error: userError } = await getCurrentUser();
    if (userError || !user) {
        return { error: userError ?? new Error("You're not signed in.") };
    }

    // remove the user's uploaded images first (journal photos in <id>/, profile pictures in <id>/profile/);
    // not fatal if this fails, the account itself still gets deleted
    try {
        const bucket = supabase.storage.from("journal-images");
        const folders = [user.id, `${user.id}/profile`];
        const paths = [];
        for (const folder of folders) {
            const { data, error } = await bucket.list(folder, { limit: 1000 });
            if (error) throw error;
            // folders come back as entries with no id
            data.filter((f) => f.id).forEach((f) => paths.push(`${folder}/${f.name}`));
        }
        if (paths.length) {
            const { error } = await bucket.remove(paths);
            if (error) throw error;
        }
    } catch (error) {
        console.error("Couldn't remove all uploaded images:", error);
    }

    const { error } = await supabase.rpc("delete_user");
    if (error) return { error };

    // the session belongs to a user that no longer exists; clear it locally
    await supabase.auth.signOut({ scope: "local" });
    return { error: null };
}

export async function signOut() {
    console.log("Signing out right now");
    return await supabase.auth.signOut();
}