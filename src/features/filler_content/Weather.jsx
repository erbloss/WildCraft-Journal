import { useState, useEffect } from "react";
import { getCoordinates, getTodaysWeather } from "./weatherService.js";
import Skeleton, { SkeletonGroup } from "../../components/ui/Skeleton";
import "../../styles/filler_content.css";

/*
Displays today's high/low temperature, humidity, and wind speed for the user's selected location.
The last searched location is saved in localStorage so it persists between visits.
*/

const LOCATION_KEY = "weatherLocation";

// read the previously saved location, if any
function getSavedLocation() {
    try {
        const saved = localStorage.getItem(LOCATION_KEY);
        return saved ? JSON.parse(saved) : null;
    } catch {
        return null;
    }
}

// split a saved location name like "Portland, Oregon" into city and state
function splitLocationName(name) {
    const [city, ...rest] = name.split(", ");
    return { city, state: rest.join(", ") };
}

export default function Weather() {

    const [cityInput, setCityInput] = useState("");
    const [location, setLocation] = useState(getSavedLocation);
    const [weather, setWeather] = useState(null);
    const [loading, setLoading] = useState(location !== null);
    const [error, setError] = useState("");

    async function loadWeather(loc) {
        setLoading(true);
        setError("");

        const { data, error } = await getTodaysWeather(loc.latitude, loc.longitude);
        if (error) {
            setError(error);
        } else {
            setWeather(data);
        }
        setLoading(false);
    }

    // load weather for the previously saved location on first render
    useEffect(() => {
        if (!location) {
            return;
        }
        getTodaysWeather(location.latitude, location.longitude).then(({ data, error }) => {
            if (error) {
                setError(error);
            } else {
                setWeather(data);
            }
            setLoading(false);
        });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    async function handleSubmit(e) {
        e.preventDefault();
        if (!cityInput.trim()) {
            return;
        }

        setLoading(true);
        setError("");

        const { data: loc, error } = await getCoordinates(cityInput.trim());
        if (error) {
            setError(error);
            setLoading(false);
            return;
        }

        localStorage.setItem(LOCATION_KEY, JSON.stringify(loc));
        setLocation(loc);
        setCityInput("");
        await loadWeather(loc);
    }

    const { city, state } = location ? splitLocationName(location.name) : {};

    return (
        <div className="white-backer mb-10">
            <h2>Today's Forecast:</h2>

            {/* Location search */}
            <form className="weather-form" onSubmit={handleSubmit}>
                <input
                    type="text"
                    placeholder="Zip Code"
                    value={cityInput}
                    onChange={(e) => setCityInput(e.target.value)}
                />
                <button type="submit" disabled={loading}>➜</button>
            </form>

            {/* skeleton shaped like the weather details while they load */}
            {loading && (
                <SkeletonGroup label="Loading weather...">
                    <div className="weather-location">
                        <Skeleton variant="circle" width="3rem" height="3rem" />
                        <div style={{ flex: 1 }}>
                            <Skeleton variant="line" width="70%" />
                            <Skeleton variant="line" width="45%" />
                        </div>
                    </div>
                    <Skeleton variant="line" width="90%" />
                    <Skeleton variant="line" width="60%" />
                    <Skeleton variant="line" width="55%" />
                </SkeletonGroup>
            )}
            {error && <p>{error}</p>}

            {!loading && !error && weather && location && (
                <div className="fade-in-up">

                    {/* sky icon on the left, city (line 1) and state (line 2) on the right */}
                    <h3 className="weather-location">
                        <span className="weather-sky">
                            <img
                                className="weather-icon"
                                src={weather.sky.icon}
                                alt={weather.sky.label}
                                title={weather.sky.label}
                            />
                        </span>
                        <span className="weather-location-text">
                            <strong>{city}</strong>
                            {state && <small>{state}</small>}
                        </span>
                    </h3>



                    <p><strong>High:</strong> {weather.high}°F <strong>Low:</strong> {weather.low}°F</p>
                    <p><strong>Humidity:</strong> {weather.humidity}%</p>
                    <p><strong>Wind:</strong> {weather.windSpeed} mph</p>
                </div>
            )}

            {!loading && !error && !location && (
                <p>Enter a zip code to see today's weather.</p>
            )}
        </div>
    )
}
