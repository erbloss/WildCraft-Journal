import { useState, useEffect } from "react";
import { getFactOfTheDay } from "./factsService.js";
import Skeleton, { SkeletonGroup } from "../../components/ui/Skeleton";
import "../../styles/filler_content.css";

/*
Displays a nature fact of the day: a popular plant or fungi species and its Wikipedia summary.
The fact changes once per day.
*/

export default function Facts() {

    const [fact, setFact] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        getFactOfTheDay().then(({ data, error }) => {
            if (error) {
                setError(error);
            } else {
                setFact(data);
            }
            setLoading(false);
        });
    }, []);

    return (
        <div className="white-backer mb-10">
            <h2>Specimen of the Day:</h2>

            {/* skeleton shaped like the photo, names, and summary while they load */}
            {loading && (
                <SkeletonGroup label="Loading specimen of the day...">
                    <Skeleton height="140px" style={{ marginBottom: "10px" }} />
                    <Skeleton variant="line" width="60%" height="1.2em" />
                    <Skeleton variant="line" width="40%" />
                    <Skeleton variant="line" width="100%" />
                    <Skeleton variant="line" width="95%" />
                    <Skeleton variant="line" width="80%" />
                </SkeletonGroup>
            )}
            {error && <p>{error}</p>}

            {!loading && !error && fact && (
                <div className="fade-in-up">
                    {fact.photoUrl && (
                        <img
                            className="fact-img"
                            src={fact.photoUrl}
                            alt={fact.commonName}
                            title={fact.photoAttribution}
                        />
                    )}
                    <h3 className="fact-name">{fact.commonName}</h3>
                    <p className="fact-scientific"><em>{fact.scientificName}</em></p>
                    <p>{fact.summary}</p>
                    <a
                        className="button fact-link"
                        href={fact.wikipediaUrl}
                        target="_blank"
                        rel="noreferrer"
                    >
                        More info ≫
                    </a>
                </div>
            )}
        </div>
    )
}
