/*
Filtering for the dashboard's journal entries.
Every filter is "" when unused; an entry must pass all active filters to be shown.
*/

export const EMPTY_FILTERS = { month: "", season: "", speciesType: "", dateRange: "" };

export const MONTHS = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
];

// months are 0-based (0 = January). Northern hemisphere, meteorological seasons
export const SEASONS = {
    spring: { label: "Spring", months: [2, 3, 4] },
    summer: { label: "Summer", months: [5, 6, 7] },
    fall: { label: "Fall", months: [8, 9, 10] },
    winter: { label: "Winter", months: [11, 0, 1] },
};

export const DATE_RANGES = {
    week: "This week",
    month: "This month",
    year: "This year",
};

// "2026-03-01" -> local midnight on March 1st.
// new Date("2026-03-01") would read it as UTC, which lands on the previous day in the Americas
export function parseEntryDate(value) {
    if (!value) return null;
    const [year, month, day] = value.split("T")[0].split("-").map(Number);
    return new Date(year, month - 1, day);
}

// first day of the current week (Sunday), month or year, at midnight
function rangeStart(range, now = new Date()) {
    switch (range) {
        case "week":
            return new Date(now.getFullYear(), now.getMonth(), now.getDate() - now.getDay());
        case "month":
            return new Date(now.getFullYear(), now.getMonth(), 1);
        case "year":
            return new Date(now.getFullYear(), 0, 1);
        default:
            return null;
    }
}

export function countActiveFilters(filters) {
    return Object.values(filters).filter(Boolean).length;
}

// distinct species types from the user's own entries, A-Z, for the species type options
export function getSpeciesTypes(entries) {
    const types = new Set(entries.map((entry) => entry.species_type).filter(Boolean));
    return [...types].sort((a, b) => a.localeCompare(b, undefined, { sensitivity: "base" }));
}

export function matchesFilters(entry, filters) {
    if (filters.speciesType && entry.species_type !== filters.speciesType) return false;

    const usesDate = filters.month !== "" || filters.season || filters.dateRange;
    if (!usesDate) return true;

    // entries without a found date can't match any date-based filter
    const found = parseEntryDate(entry.date);
    if (!found) return false;

    if (filters.month !== "" && found.getMonth() !== Number(filters.month)) return false;
    if (filters.season && !SEASONS[filters.season].months.includes(found.getMonth())) return false;
    if (filters.dateRange && found < rangeStart(filters.dateRange)) return false;

    return true;
}

// search box: every word typed must appear somewhere in the entry's species, type, location or notes.
// case-insensitive, so "ridge chant" finds a chanterelle found on Ridge Trail
export function matchesSearch(entry, query) {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    if (words.length === 0) return true;

    const text = [entry.species_found, entry.species_type, entry.location_name, entry.notes]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

    return words.every((word) => text.includes(word));
}
