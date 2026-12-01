// Returns all image URLs saved on a journal entry, cover first.
// Entries saved before multi-image support only have image_url.
export function getEntryImageUrls(entry) {
    if (entry?.image_urls?.length) return entry.image_urls;
    if (entry?.image_url) return [entry.image_url];
    return [];
}
