import { supabase } from "@/lib/supabase";

export async function signUp(email, password) {
    return await supabase.auth.signUp({
        email, password,
    });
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

export async function signOut() {
    console.log("Signing out right now");
    return await supabase.auth.signOut();
}