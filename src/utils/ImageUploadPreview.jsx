// Displays a grid of image previews. The first image is the cover;
// clicking any other preview makes it the cover. Each preview can also be removed.
// images: [{ id, src }]  - src can be a saved image URL or an object URL for a newly selected file

export default function ImageUploadPreview({ images = [], onRemove, onSetCover }) {
    if (images.length === 0) {
        return null;
    }

    return (
        <div>
            <label>Preview:</label>
            {images.length > 1 && (
                <p className="form-message">
                    <small>Click an image to make it the cover.</small></p>
            )}
            <div className="image-preview-grid">
                {images.map((image, index) => {
                    const isCover = index === 0;
                    return (
                        <div
                            className={`image-preview-item ${isCover ? "is-cover" : ""}`}
                            key={image.id}
                        >
                            <button
                                type="button"
                                className="image-preview-select"
                                onClick={() => onSetCover(image.id)}
                                disabled={isCover}
                                aria-label={isCover
                                    ? `Image ${index + 1} (cover)`
                                    : `Make image ${index + 1} the cover`}
                                title={isCover ? "Cover image" : "Make cover"}
                            >
                                <img
                                    src={image.src}
                                    alt=""
                                    className="image-preview-thumb"
                                />
                            </button>
                            {isCover && (
                                <span className="image-preview-cover">Cover</span>
                            )}
                            <button
                                type="button"
                                className="image-preview-remove"
                                onClick={() => onRemove(image.id)}
                                aria-label={`Remove image ${index + 1}`}
                            >
                                ×
                            </button>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
