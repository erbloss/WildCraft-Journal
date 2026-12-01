import { useState, useEffect } from "react";
import { getEntries } from "./journalService.js";
import JournalCard from "./components/JournalCard.jsx";
import PageDivider from "../../assets/images/page_divider2.png";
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

    const sortedEntries = [...entries].sort((a, b) => {
        switch (sortBy) {
            // sorts by the date the specimen was added
            case "date_added":
                return new Date(b.created_at || 0) -
                    new Date(a.created_at || 0);

            // sorts by date the specimen was found. DEFAULT
            case "date_found":
                return new Date(b.date_found || 0) -
                    new Date(a.date_found || 0);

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
        <div>
            <h1>Your Foraging Companion</h1>

            <div className="page-divider-container">
                <img
                    src={PageDivider}
                    alt="decorative page divider"
                ></img>
            </div>

            {/* Sorting drop down*/}
            <div className="journal-sort mt-10">
                <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                >
                    <option value="date_found">Date Found (Newest)</option>
                    <option value="date_added">Date Added (Newest)</option>
                    <option value="alphabetical">Alphabetical (A-Z)</option>
                    <option value="type">Species Type</option>

                </select>
            </div>

            {/* skeleton cards while entries load */}
            {loading && (
                <SkeletonGroup label="Loading your journal entries..." className="journal-grid mt-10">
                    {[0, 1, 2].map((i) => (
                        <div className="journal-card" key={i}>
                            <Skeleton height="220px" style={{ borderRadius: 0 }} />
                            <div className="journal-card-content">
                                <Skeleton variant="line" width="60%" height="1.4em" style={{ margin: "16px auto" }} />
                                <Skeleton variant="line" width="70%" />
                                <Skeleton variant="line" width="85%" />
                                <Skeleton variant="line" width="50%" />
                                <Skeleton width="100px" height="36px" style={{ margin: "16px 0" }} />
                            </div>
                        </div>
                    ))}
                </SkeletonGroup>
            )}

            {/* Journal card carousel - cards fade in one after another */}
            {!loading && (
                <div className="journal-grid mt-10">

                    {sortedEntries.map((entry, index) => (
                        <JournalCard
                            key={entry.id}
                            entry={entry}
                            index={index}
                        />
                    ))}

                </div>
            )}

        </div>
    );
}