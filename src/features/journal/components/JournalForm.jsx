import { useEffect, useRef, useState } from "react";
import ImageUploadPreview from "../../../utils/ImageUploadPreview";
import { getEntryImageUrls } from "../../../utils/entryImages";
import InputPredictor from "./InputPredictor";
import "../../../styles/journal.css";

// This file is responsible for displaying fields and validating input. It then returns the form data.

const MAX_IMAGES = 5;

// slide titles for the stepped (one section at a time) layout, in order
const STEPS = ["What & When", "Where", "Notes & Photos"];
const LAST_STEP = STEPS.length - 1;

export default function JournalForm({
    initialData = null,
    onSubmit,
    submitText = "Save Entry",
    loading = false,
    // for edit page to show delete button
    showDelete = false,
    onDelete,
    // show one section at a time with Previous / Next buttons (used by the new entry page)
    stepped = false,
}) {

    // which slide is showing when stepped; the three sections stay mounted so nothing typed is lost
    const [step, setStep] = useState(0);
    const sectionRefs = useRef([]);
    // skip moving focus on the first render, only when the user changes slides
    const hasChangedStep = useRef(false);

    const [species_found, setSpeciesFound] = useState("");
    const [species_type, setSpeciesType] = useState("");
    const [otherValue, setOtherValue] = useState("");
    const [date, setDateFound] = useState("");
    const [location_name, setLocationName] = useState("");
    const [latitude, setLatitude] = useState("");
    const [longitude, setLongitude] = useState("");
    const [weather, setWeather] = useState("");
    const [notes, setNotes] = useState("");
    // every image in the form, in display order (first one is the cover):
    //   saved image:  { id, src }          - src is its public URL
    //   new image:    { id, src, file }    - src is an object URL for previewing the File
    const [images, setImages] = useState([]);
    const [imageMessage, setImageMessage] = useState("");

    const [message, setMessage] = useState("");

    // fill form if in edit mode for existing entry (re-fills whenever a different entry is passed in).
    // done during render rather than in an effect, the same way RecipeForm does it
    const [loadedData, setLoadedData] = useState(null);
    if (initialData && initialData !== loadedData) {
        setLoadedData(initialData);
        setSpeciesFound(initialData.species_found || "");
        setDateFound(initialData.date ?
            initialData.date.split("T")[0]
            : "");
        setLocationName(initialData.location_name || "");
        setLatitude(initialData.latitude || "");
        setLongitude(initialData.longitude || "");
        setNotes(initialData.notes || "");
        setWeather(initialData.weather || "");
        setSpeciesType(initialData.species_type || "");
        setImages(getEntryImageUrls(initialData).map((url) => ({ id: url, src: url })));
        setImageMessage("");
    }

    // add newly chosen files, keeping only images and never going over MAX_IMAGES
    function handleImageSelect(e) {
        const chosen = Array.from(e.target.files ?? []);
        // clear the input so choosing the same file again still triggers onChange
        e.target.value = "";

        const validImages = chosen.filter((file) => file.type.startsWith("image/"));
        const openSlots = MAX_IMAGES - images.length;
        const toAdd = validImages.slice(0, Math.max(openSlots, 0));

        const problems = [];
        if (validImages.length < chosen.length) {
            problems.push("Only image files can be added.");
        }
        if (validImages.length > toAdd.length) {
            problems.push(`You can add up to ${MAX_IMAGES} images per entry.`);
        }
        setImageMessage(problems.join(" "));

        const newImages = toAdd.map((file) => ({
            id: crypto.randomUUID(),
            src: URL.createObjectURL(file),
            file,
        }));
        setImages((current) => [...current, ...newImages]);
    }

    function handleImageRemove(id) {
        const removed = images.find((image) => image.id === id);
        if (removed?.file) {
            URL.revokeObjectURL(removed.src);
        }
        setImages((current) => current.filter((image) => image.id !== id));
        setImageMessage("");
    }

    // the cover is always the first image, so move the chosen one to the front
    function handleSetCover(id) {
        setImages((current) => {
            const chosen = current.find((image) => image.id === id);
            if (!chosen) return current;
            return [chosen, ...current.filter((image) => image.id !== id)];
        });
    }


    function handleSpeciesChange(text) {
        setSpeciesFound(text);
        setSpeciesType("");
        setOtherValue("");
    }

    // disables the species type dropdown when input selector option is selected and sets species type, species found
    function handleSpeciesSelect(text) {
        if (text.food === "Other") {
            setSpeciesFound("");
            setOtherValue("");
            setSpeciesType("Other");
            return;
        }

        setSpeciesFound(text.food);
        setSpeciesType(text.category);
        setOtherValue("");
    }

    function handleOtherSpecies(text) {
        setOtherValue(text);
        setSpeciesFound(text);
        setSpeciesType("Other");
    }

    // determine if input is in decimal degree format 'XXX.XXXXXXXX'
    // returns true if correct or null. False if incorrect format.
    function isDecimalDegree(input) {
        //allow for blank imput
        if (input === "") return true;

        const regex = /^[-+]?((1[0-7]\d(\.\d{1,8})?)|([1-9]?\d(\.\d{1,8})?)|180(\.0{1,8})?)$/;

        return regex.test(input);
    }

    // returns an error message if latitude / longitude aren't decimal degrees, otherwise ""
    function getCoordinateError() {
        if (!isDecimalDegree(latitude)) {
            return "Invalid latitude value. Use decimal degrees, e.g. 44.4759";
        }
        if (!isDecimalDegree(longitude)) {
            return "Invalid longitude value. Use decimal degrees, e.g. -73.2121";
        }
        return "";
    }

    // checks the fields on one slide: the browser's own required-field check,
    // plus the lat / long format on the Where slide. Returns true when it's OK to move on.
    function validateStep(index) {
        const fields = sectionRefs.current[index]?.querySelectorAll("input, select, textarea") ?? [];
        for (const field of fields) {
            // reportValidity shows the browser's "Please fill out this field" bubble
            if (!field.reportValidity()) return false;
        }

        if (index === 1) {
            const coordinateError = getCoordinateError();
            setMessage(coordinateError);
            if (coordinateError) return false;
        }
        return true;
    }

    function goNext() {
        setMessage("");
        if (!validateStep(step)) return;
        hasChangedStep.current = true;
        setStep((current) => Math.min(current + 1, LAST_STEP));
    }

    function goPrevious() {
        setMessage("");
        hasChangedStep.current = true;
        setStep((current) => Math.max(current - 1, 0));
    }

    // after changing slides, put keyboard focus on the new slide's first field
    useEffect(() => {
        if (!stepped || !hasChangedStep.current) return;
        sectionRefs.current[step]?.querySelector("input, select, textarea")?.focus();
    }, [step, stepped]);

    // handle the submit button being clicked.
    const handleSubmit = async (e) => {
        e.preventDefault();

        // pressing Enter in a field on an earlier slide moves forward instead of submitting
        if (stepped && step < LAST_STEP) {
            goNext();
            return;
        }

        // validate latitude and longitude (the message shows above the buttons)
        setMessage("");
        const coordinateError = getCoordinateError();
        if (coordinateError) {
            setMessage(coordinateError);
            // send the user back to the slide with the problem
            if (stepped) setStep(1);
            return;
        }
        // return form data
        await onSubmit({
            species_found: species_type === "Other" ?
                otherValue.trim() : species_found,
            species_type,
            date,
            location_name,
            latitude,
            longitude,
            weather,
            notes,
            // saved images the user kept, and new files still to upload
            kept_image_urls: images.filter((image) => !image.file).map((image) => image.src),
            new_image_files: images.filter((image) => image.file).map((image) => image.file),
        })
    }


    return (
        <div>

            {stepped && (
                <ol className="form-steps" aria-label="Form progress">
                    {STEPS.map((title, index) => (
                        <li
                            key={title}
                            className={index === step ? "form-step active" : index < step ? "form-step done" : "form-step"}
                            aria-current={index === step ? "step" : undefined}
                        >
                            <span className="form-step-number">{index + 1}</span>
                            <span className="form-step-title">{title}</span>
                        </li>
                    ))}
                </ol>
            )}

            <form
                onSubmit={handleSubmit}
                className={stepped ? "flex-container stepped-form" : "flex-container"}
            >

                {/* New form section **************************** */}
                <div
                    className="flex-section"
                    ref={(el) => { sectionRefs.current[0] = el; }}
                    hidden={stepped && step !== 0}
                >

                    <div className="form-field">
                        <label htmlFor="species-found">Species Found*</label>
                        <InputPredictor
                            id="species-found"
                            value={species_type === "Other" ?
                                "Other" : species_found}
                            onChange={handleSpeciesChange}
                            onSelect={handleSpeciesSelect}
                        />
                    </div>

                    {species_type === "Other" && (
                        <div className="form-field">
                            <label htmlFor="other-species">
                                Species (other)*</label>
                            <input
                                id="other-species"
                                type="text"
                                value={otherValue}
                                onChange={(e) => handleOtherSpecies(e.target.value)}
                                placeholder="Enter other species"
                                required
                            />
                        </div>
                    )}

                    <div className="form-field">
                        <label htmlFor="date-found">Date Found*</label>
                        <input
                            id="date-found"
                            type="date"
                            value={date}
                            onChange={(e) => setDateFound(e.target.value)}
                            required
                        />
                    </div>
                </div>

                {/* New form section **************************** */}
                <div
                    className="flex-section"
                    ref={(el) => { sectionRefs.current[1] = el; }}
                    hidden={stepped && step !== 1}
                >

                    <div className="form-field">
                        <label htmlFor="location-name">Location</label>
                        <input
                            id="location-name"
                            type="text"
                            placeholder="Park name, city, etc."
                            value={location_name}
                            onChange={(e) => setLocationName(e.target.value)}
                        />
                    </div>

                    <div className="form-field">
                        <label htmlFor="latitude">Latitude, Longitude <small>(Decimal Degrees)</small></label>
                        <div className="lat-long-row">
                            <input
                                id="latitude"
                                type="text"
                                inputMode="decimal"
                                aria-label="Latitude"
                                className="lat-long-input"
                                placeholder="Latitude, e.g. 40.1546"
                                value={latitude}
                                onChange={(e) => setLatitude(e.target.value)}
                            />
                            <input
                                id="longitude"
                                type="text"
                                inputMode="decimal"
                                aria-label="Longitude"
                                className="lat-long-input"
                                placeholder="Longitude, e.g. -75.2216"
                                value={longitude}
                                onChange={(e) => setLongitude(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="form-field">
                        <label htmlFor="weather">Weather</label>
                        <input
                            id="weather"
                            type="text"
                            placeholder="Rainy, unusually warm, etc."
                            value={weather}
                            onChange={(e) => setWeather(e.target.value)}
                        />
                    </div>
                </div>

                {/* New form section ***************************** */}
                <div
                    className="flex-section"
                    ref={(el) => { sectionRefs.current[2] = el; }}
                    hidden={stepped && step !== 2}
                >
                    <div className="form-field">
                        <label htmlFor="notes">Notes</label>
                        <textarea
                            id="notes"
                            placeholder="Trail name, harvesting details, recipes ..."
                            rows={5}
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                        />
                    </div>

                    <div className="form-field">
                        <label htmlFor="entry-image">
                            Images <small>({images.length} of {MAX_IMAGES})</small>
                        </label>
                        <input
                            id="entry-image"
                            type="file"
                            accept="image/*"
                            multiple
                            disabled={images.length >= MAX_IMAGES}
                            onChange={handleImageSelect}
                        />
                        {imageMessage && (
                            <p className="form-message" role="alert">
                                <small>{imageMessage}</small></p>
                        )}
                    </div>

                    <ImageUploadPreview
                        images={images}
                        onRemove={handleImageRemove}
                        onSetCover={handleSetCover}
                    />

                    {/* single-page layout (edit page): message and buttons live in this section */}
                    {!stepped && (
                        <>
                            {message && (
                                <p className="form-message" role="alert">{message}</p>
                            )}

                            <div className="button-row flex-section">
                                <button
                                    type="submit"
                                    disabled={loading}
                                >
                                    {loading ? "Saving..." : submitText}
                                </button>

                                {showDelete && (
                                    <button
                                        type="button"
                                        onClick={onDelete}
                                        className="delete-btn button-secondary"
                                    > Delete Entry
                                    </button>
                                )}
                            </div>
                        </>
                    )}
                </div>

                {/* slide navigation: Previous / Next, and Submit on the last slide */}
                {stepped && (
                    <div className="form-step-nav">
                        {message && (
                            <p className="form-message" role="alert">{message}</p>
                        )}

                        <div className="button-row">
                            {step > 0 && (
                                <button
                                    key="previous"
                                    type="button"
                                    className="button-secondary"
                                    onClick={goPrevious}
                                    disabled={loading}
                                >
                                    Previous
                                </button>
                            )}

                            {/* keys keep React from reusing the Next button as Submit mid-click */}
                            {step < LAST_STEP ? (
                                <button key="next" type="button" onClick={goNext}>
                                    Next
                                </button>
                            ) : (
                                <button key="submit" type="submit" disabled={loading}>
                                    {loading ? "Saving..." : submitText}
                                </button>
                            )}
                        </div>
                    </div>
                )}
            </form>

            <p className="required-note">
                <small>* required field</small></p>

        </div>
    );
}
