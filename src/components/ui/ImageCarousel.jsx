import { useState } from "react";
import "../../styles/journal.css";

// Shows one image at a time with left/right arrows and position dots.
// Starts on the first image (the cover) and wraps around at either end.
// Arrows and dots only appear when there is more than one image.
//   images:       array of image URLs
//   fallback:     image to show when there are none
//   alt:          base alt text (e.g. the species name)
//   className:    extra class for the wrapper, imgClassName: class for the <img>

export default function ImageCarousel({ images = [], fallback, alt = "", className = "", imgClassName = "" }) {
    const [imageIndex, setImageIndex] = useState(0);
    const imageCount = images.length;
    const currentIndex = imageCount ? imageIndex % imageCount : 0;

    function showPrevImage() {
        setImageIndex((currentIndex - 1 + imageCount) % imageCount);
    }

    function showNextImage() {
        setImageIndex((currentIndex + 1) % imageCount);
    }

    return (
        <div className={`image-carousel ${className}`}>
            <img
                className={imgClassName}
                src={images[currentIndex] || fallback}
                alt={imageCount > 1
                    ? `${alt} (image ${currentIndex + 1} of ${imageCount})`
                    : alt}
            />

            {imageCount > 1 && (
                <>
                    <button
                        type="button"
                        className="carousel-arrow carousel-arrow-left"
                        onClick={showPrevImage}
                        aria-label="Previous image"
                    >
                        ‹
                    </button>
                    <button
                        type="button"
                        className="carousel-arrow carousel-arrow-right"
                        onClick={showNextImage}
                        aria-label="Next image"
                    >
                        ›
                    </button>
                    <div className="carousel-dots" aria-hidden="true">
                        {images.map((url, i) => (
                            <span
                                key={url}
                                className={`carousel-dot ${i === currentIndex ? "is-active" : ""}`}
                            />
                        ))}
                    </div>
                </>
            )}
        </div>
    );
}
