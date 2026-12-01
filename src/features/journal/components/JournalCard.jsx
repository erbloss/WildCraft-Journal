import { useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

import "../../../styles/journal.css";

import defaultImage from "../../../assets/images/leaf.png";
import { getEntryImageUrls } from "../../../utils/entryImages";
import ImageCarousel from "../../../components/ui/ImageCarousel";

// capitalizes the first letter of each sentence for display (the saved note is unchanged).
// skips words like "iPhone" whose second letter is already uppercase.
function toSentenceCase(text = "") {
    return text.replace(/(^\s*|[.!?]\s+)([a-z])(?![A-Z])/g, (_, before, letter) => before + letter.toUpperCase());
}

// index: position in the list, used to stagger the fade-in animation
export default function JournalCard({ entry, index = 0 }) {
    const notesBoxRef = useRef(null);
    const notesTextRef = useRef(null);
    const [isTruncated, setIsTruncated] = useState(false);

    // the note is truncated when its full text is taller than the fixed 100px box.
    // compares against the box (not the text element) so the result doesn't flip while hovered.
    // re-checks when the card width changes, since that changes how the text wraps.
    useLayoutEffect(() => {
        const box = notesBoxRef.current;
        const text = notesTextRef.current;
        if (!box || !text) return;

        const check = () => setIsTruncated(text.scrollHeight > box.clientHeight + 1);
        check();

        const observer = new ResizeObserver(check);
        observer.observe(box);
        return () => observer.disconnect();
    }, [entry.notes]);

    return (
        // stagger is capped at 10 so long lists don't wait seconds for the last cards
        <article className="journal-card fade-in-up" style={{ "--i": Math.min(index, 10) }}>

            <ImageCarousel
                images={getEntryImageUrls(entry)}
                fallback={defaultImage}
                alt={entry.species_found}
                imgClassName="journal-card-img"
            />

            <div className="journal-card-content">

                <h2 className="text-centered text-capitalized entry-species">{entry.species_found}</h2>

                <p>
                    <strong> Date Found:</strong>{" "}
                    {new Date(entry.date).toLocaleDateString()}
                </p>

                <p className="text-capitalized">
                    <strong> Location:</strong>{" "}
                    {entry.location_name}
                </p>
                <div
                    ref={notesBoxRef}
                    className={`journal-card-notes ${isTruncated ? "is-truncated" : ""}`}
                    // focusable only when truncated, so keyboard users can reveal the full note too
                    tabIndex={isTruncated ? 0 : undefined}
                >
                    <p ref={notesTextRef} className="journal-card-notes-text">
                        <strong>Notes:</strong>{" "}
                        {toSentenceCase(entry.notes ?? "")}
                    </p>
                </div>

                {/* pinned to the bottom of the card: button left, created date right */}
                <div className="journal-card-footer">
                    <Link
                        to={`/edit/${entry.id}`}
                        viewTransition
                        className="button journal-card-button"
                    >
                        View / Edit
                    </Link>

                    <p className="journal-card-created">
                        <small>Entry created{" "}
                            {new Date(entry.created_at).toLocaleDateString()}
                        </small>
                    </p>
                </div>

            </div>

        </article>
    );
}