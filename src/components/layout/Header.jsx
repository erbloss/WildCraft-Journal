import LeftDivider from "../../assets/images/left_divider.png";
import RightDivider from "../../assets/images/right_divider.png";

// Reusable page header: decorative dividers on either side of the page title.
// Usage: <Header title="Settings" />

export default function Header({ title }) {
    return (
        <div className="page-header">
            <img src={LeftDivider} alt="" aria-hidden="true" />
            <h1>{title}</h1>
            <img src={RightDivider} alt="" aria-hidden="true" />
        </div>
    );
}
