import { supabase } from "@/lib/supabase";

/* 
Contains reusable database functions for Supabase logic
*/

export async function createEntry(entryData) {
    const { data: { user } } = await supabase.auth.getUser();
    const { data, error } = await supabase
        .from("journal_entries")
        .insert([{
            ...entryData,
            user_id: user.id
        }]);

    return { data, error };
};

export async function getUserID() {
    const { data: { user }, } = await supabase.auth.getUser();
    const user_id = user.id
    return user_id;
};

export async function getEntries() {
    const { data, error } = await supabase
        .from("journal_entries")
        .select("*")
        .order("date", { ascending: false });
    return { data, error };
}

// one entry by id; data is null when it doesn't exist (or belongs to another user)
export async function getEntry(entryID) {
    const { data, error } = await supabase
        .from("journal_entries")
        .select("*")
        .eq("id", entryID)
        .maybeSingle();
    return { data, error };
}

export async function updateEntry(entryID, entryData) {
    const { data, error } = await supabase
        .from("journal_entries")
        .update(entryData)
        .eq("id", entryID)
        .select();

    return { data, error };
}

export async function deleteEntry(entryID) {
    const { error } = await supabase
        .from("journal_entries")
        .delete()
        .eq("id", entryID);

    return { error };
}

// function to properly format and upload images to supabase
export async function uploadJournalImage(file, userId) {
    if (!file) {
        return {
            publicUrl: null,
            error: null,
        };
    }
    const fileExt = file.name.split(".").pop();
    // random suffix so several images uploaded in the same millisecond don't collide
    const fileName = `${userId}/${Date.now()}-${crypto.randomUUID()}.${fileExt}`;

    const { error: uploadError } = await supabase.storage
        .from("journal-images").upload(fileName, file);

    if (uploadError) {
        return {
            publicUrl: null,
            error: uploadError,
        };
    }

    const { data } = supabase.storage
        .from("journal-images")
        .getPublicUrl(fileName);

    return {
        publicUrl: data.publicUrl,
        error: null,
    };
}

// upload several images at once; returns their public URLs in the same order
export async function uploadJournalImages(files, userId) {
    const results = await Promise.all(
        files.map((file) => uploadJournalImage(file, userId))
    );

    const failed = results.find((result) => result.error);
    if (failed) {
        return { publicUrls: [], error: failed.error };
    }

    return { publicUrls: results.map((result) => result.publicUrl), error: null };
}
