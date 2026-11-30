import { Link } from "react-router-dom";

import "../../../styles/journal.css";

import defaultImage from "../../../assets/images/leaf.png";
import locationIcon from "../../../assets/icons/map_ping.svg";
import foundIcon from "../../../assets/icons/magnifier.svg";

// index: position in the list, used to stagger the fade-in animation
export default function JournalCard({ entry, index = 0 }) {
    return (
        // stagger is capped at 10 so long lists don't wait seconds for the last cards
        <article className="journal-card fade-in-up" style={{ "--i": Math.min(index, 10) }}>

            <img
                className="journal-card-img"
                src={entry.image_url || defaultImage}
                alt={entry.species_found}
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
                    <br />
                    {" ("}{entry.latitude}
                    {", "} {entry.longitude}{")"}
                </p>

                <p>

                </p>

                <p className="journal-card-notes">
                    {entry.notes}
                </p>

                <Link
                    to={`/edit/${entry.id}`}
                    viewTransition
                    className="button journal-card-button"
                >
                    View / Edit
                </Link>

                <p className="text-right">
                    <small>Entry created{" "}
                        {new Date(entry.created_at).toLocaleDateString()}
                    </small>
                </p>

            </div>

        </article>
    );
}