import { Link } from "react-router-dom";

// Handles the 404 page not found error
// user may click link to return to home page

export default function NotFoundPage() {
    return (
        <div className="container-centered">
            <h1>Page Not Found</h1>
            <h3>We couldn't find the page you were looking for.</h3>
            <Link to="/" viewTransition className="button">
                Return Home
            </Link>
        </div>
    );
}
