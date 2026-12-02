import { Link } from "react-router-dom";

import "../../../styles/journal.css";

import defaultImage from "../../../assets/images/leaf.png";
import { getEntryImageUrls } from "../../../utils/entryImages";
import ImageCarousel from "../../../components/ui/ImageCarousel";

// one row in the dashboard's stacked list: image on the left, details on the right.
// index: position in the list, used to stagger the fade-in animation
export default function JournalCard({ entry, index = 0 }) {
    return (
        // stagger is capped at 10 so long lists don't wait seconds for the last cards
        <article className="journal-card fade-in-up" style={{ "--i": Math.min(index, 10) }}>

            <ImageCarousel
                images={getEntryImageUrls(entry)}
                fallback={defaultImage}
                alt={entry.species_found}
                className="journal-card-media"
                imgClassName="journal-card-img"
            />

            <div className="journal-card-content">

                <h2 className="text-capitalized entry-species">{entry.species_found}</h2>

                <p>
                    <strong>Date Found:</strong>{" "}
                    {new Date(entry.date).toLocaleDateString()}
                </p>

                <p className="text-capitalized">
                    <strong>Location:</strong>{" "}
                    {entry.location_name}
                </p>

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
