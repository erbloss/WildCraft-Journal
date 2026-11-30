import "../../styles/animations.css";

/*
Grey placeholder shape with a shimmer, shown while content loads.
    - variant: "line" (text line), "circle", or "block" (default - any rectangle)
    - width / height: any CSS size, e.g. "60%" or "140px"
Hidden from screen readers - wrap a group of skeletons in <SkeletonGroup> so it is announced once as "Loading".
*/

export default function Skeleton({ variant = "block", width, height, style }) {
    const variantClass = variant === "block" ? "" : `skeleton-${variant}`;

    return (
        <span
            className={`skeleton ${variantClass}`}
            style={{ width, height, ...style }}
            aria-hidden="true"
        />
    );
}

// wraps a set of skeletons so screen readers hear "Loading..." once instead of nothing
export function SkeletonGroup({ label = "Loading...", children, className }) {
    return (
        <div className={className} role="status">
            <span className="visually-hidden">{label}</span>
            {children}
        </div>
    );
}
