import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { getEntries } from "./journalService.js";
import JournalCard from "./components/JournalCard.jsx";
import EntryFilterMenu from "./components/EntryFilterMenu.jsx";
import { EMPTY_FILTERS, matchesFilters, matchesSearch, getSpeciesTypes, parseEntryDate } from "./entryFilters.js";

const ENTRIES_PER_PAGE = 15;
import Skeleton, { SkeletonGroup } from "../../components/ui/Skeleton";
import "../../styles/styles.css"
import "../../styles/journal.css"
/*
This page will display the user's most recent 10 journal entries.
    - entries displayed as cards in album
Each journal entry may be clicked on to navigate to a page to view/edit that entry.
User can search by date or species to find past journal entries.
*/



export default function DashboardPage() {

    const [entries, setEntries] = useState([]);
    const [loading, setLoading] = useState(true);
    const [sortBy, setSortBy] = useState("date_found");
    const [filters, setFilters] = useState(EMPTY_FILTERS);
    const [search, setSearch] = useState("");
    const [page, setPage] = useState(1);
    const listRef = useRef(null);

    const visibleEntries = entries.filter(
        (entry) => matchesSearch(entry, search) && matchesFilters(entry, filters)
    );

    const sortedEntries = visibleEntries.sort((a, b) => {
        switch (sortBy) {
            // sorts by the date the specimen was added
            case "date_added":
                return new Date(b.created_at || 0) -
                    new Date(a.created_at || 0);

            // sorts by date the specimen was found. DEFAULT
            case "date_found":
                return (parseEntryDate(b.date) || 0) -
                    (parseEntryDate(a.date) || 0);

            // sorts alphabetically A-Z
            case "alphabetical":
                return (a.species_found || "").localeCompare(
                    b.species_found || "",
                    undefined,
                    { sensitivity: "base" }
                );

            // sorts by species category A-Z
            case "type":
                return (a.species_type || "").localeCompare(
                    b.species_type || "",
                    undefined,
                    { sensitivity: "base" }
                );

            default:
                return 0;
        }
    });

    // only this page's slice of the sorted list is shown.
    // clamped so a page past the end (e.g. after deleting entries) shows the last page instead
    const totalPages = Math.max(1, Math.ceil(sortedEntries.length / ENTRIES_PER_PAGE));
    const currentPage = Math.min(page, totalPages);
    const pageEntries = sortedEntries.slice(
        (currentPage - 1) * ENTRIES_PER_PAGE,
        currentPage * ENTRIES_PER_PAGE
    );

    // new sort or filters: start again from page 1
    function changeSort(value) {
        setSortBy(value);
        setPage(1);
    }

    function changeFilters(value) {
        setFilters(value);
        setPage(1);
    }

    function changeSearch(value) {
        setSearch(value);
        setPage(1);
    }

    function clearSearchAndFilters() {
        setSearch("");
        setFilters(EMPTY_FILTERS);
        setPage(1);
    }

    // jump to a page and scroll back up to the toolbar above the first card
    function goToPage(number) {
        setPage(number);
        listRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }


    useEffect(() => {
        async function loadEntries() {
            const { data, error } = await getEntries();
            if (!error) {
                setEntries(data);
            }
            setLoading(false);
        }
        loadEntries();
    }, []);

    return (
        <div className="mt-10">
            {/* search box on the left; add, filter and sort icons on the right */}
            <div className="journal-toolbar" ref={listRef}>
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
                        aria-label="Search entries"
                        placeholder="Search species, location, notes..."
                        value={search}
                        onChange={(e) => changeSearch(e.target.value)}
                    />
                </div>

                <div className="journal-tools">
                    {/* Add new entry: same square icon button style as filter and sort */}
                    <Link
                        to="/entries"
                        viewTransition
                        className="journal-tool-button"
                        title="Add new entry"
                        aria-label="Add new entry"
                    >
                        {/* plus */}
                        <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor"
                            strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                            <path d="M12 5v14M5 12h14" />
                        </svg>
                    </Link>

                    {/* Filter icon: opens a panel of filter dropdowns */}
                    <EntryFilterMenu
                        filters={filters}
                        onChange={changeFilters}
                        speciesTypes={getSpeciesTypes(entries)}
                    />

                    {/* Sorting drop down: only the icon shows. The real <select> sits invisibly on top
                        of it, so clicking the icon opens the normal option list and keyboards still work */}
                    <div className="journal-sort journal-tool-button" title="Sort entries">
                        <svg className="journal-sort-icon" viewBox="0 0 24 24" width="24" height="24"
                            fill="none" stroke="currentColor" strokeWidth="2"
                            strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            {/* down arrow + up arrow */}
                            <path d="M7 4v16M3 16l4 4 4-4" />
                            <path d="M17 20V4M13 8l4-4 4 4" />
                        </svg>
                        <select
                            aria-label="Sort entries"
                            value={sortBy}
                            onChange={(e) => changeSort(e.target.value)}
                        >
                            <option value="date_found">Date Found (Newest)</option>
                            <option value="date_added">Date Added (Newest)</option>
                            <option value="alphabetical">Alphabetical (A-Z)</option>
                            <option value="type">Species Type</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* skeleton cards while entries load */}
            {loading && (
                <SkeletonGroup label="Loading your journal entries..." className="journal-grid mt-10">
                    {[0, 1, 2].map((i) => (
                        <div className="journal-card" key={i}>
                            <div className="journal-card-media">
                                <Skeleton width="100%" height="100%" style={{ display: "block", borderRadius: 0 }} />
                            </div>
                            <div className="journal-card-content">
                                <Skeleton variant="line" width="50%" height="1.4em" style={{ margin: "16px 0" }} />
                                <Skeleton variant="line" width="40%" />
                                <Skeleton variant="line" width="55%" />
                                <Skeleton width="100px" height="36px" style={{ margin: "16px 0" }} />
                            </div>
                        </div>
                    ))}
                </SkeletonGroup>
            )}

            {/* Journal cards stacked vertically - cards fade in one after another */}
            {!loading && (
                <div className="journal-grid mt-10">

                    {pageEntries.map((entry, index) => (
                        <JournalCard
                            key={entry.id}
                            entry={entry}
                            index={index}
                        />
                    ))}

                    {/* brand new journal: invite the user to add their first entry */}
                    {entries.length === 0 && (
                        <div className="journal-empty journal-empty-start">
                            <p>Add your first entry to begin your journal</p>
                            <Link to="/entries" viewTransition className="journal-first-entry-button">
                                {/* plus */}
                                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor"
                                    strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                                    <path d="M12 5v14M5 12h14" />
                                </svg>
                                New Entry
                            </Link>
                        </div>
                    )}

                    {/* nothing matched: say so instead of showing an empty page */}
                    {sortedEntries.length === 0 && entries.length > 0 && (
                        <p className="journal-empty">
                            No entries match your search or filters.{" "}
                            <button type="button" className="link-button" onClick={clearSearchAndFilters}>
                                Clear search and filters
                            </button>
                        </p>
                    )}

                </div>
            )}

            {/* page numbers: only when there is more than one page */}
            {!loading && totalPages > 1 && (
                <nav className="journal-pagination" aria-label="Journal pages">
                    <button
                        type="button"
                        className="journal-page-button"
                        onClick={() => goToPage(currentPage - 1)}
                        disabled={currentPage === 1}
                        aria-label="Previous page"
                    >
                        &lsaquo;
                    </button>

                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((number) => (
                        <button
                            key={number}
                            type="button"
                            className="journal-page-button"
                            onClick={() => goToPage(number)}
                            aria-label={`Page ${number}`}
                            aria-current={number === currentPage ? "page" : undefined}
                        >
                            {number}
                        </button>
                    ))}

                    <button
                        type="button"
                        className="journal-page-button"
                        onClick={() => goToPage(currentPage + 1)}
                        disabled={currentPage === totalPages}
                        aria-label="Next page"
                    >
                        &rsaquo;
                    </button>
                </nav>
            )}



        </div>
    );
}