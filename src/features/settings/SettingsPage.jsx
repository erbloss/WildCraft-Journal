import { useSearchParams } from "react-router-dom";

import Header from "../../components/layout/Header";
import ModeToggle from "./modeToggle";
import ProfileSettings from "./ProfileSettings";
import SecuritySettings from "./SecuritySettings";

import "../../styles/settings.css";

function ModeSettings() {
    return (
        <section className="settings-section">
            <h2>Mode</h2>
            <p className="settings-intro">Choose how WildCraft looks on this device.</p>
            <ModeToggle />
        </section>
    );
}

const CATEGORIES = [
    { id: "profile", label: "Profile", Panel: ProfileSettings },
    { id: "mode", label: "Mode", Panel: ModeSettings },
    { id: "security", label: "Security", Panel: SecuritySettings },
];

export default function SettingsPage() {
    // the open category lives in the URL (?tab=security) so it survives a refresh and can be linked to
    const [searchParams, setSearchParams] = useSearchParams();
    const active = CATEGORIES.find((c) => c.id === searchParams.get("tab")) ?? CATEGORIES[0];
    const { Panel } = active;

    function selectCategory(id) {
        setSearchParams({ tab: id }, { replace: true });
    }

    return (
        <div>
            <Header title="Settings" />

            <div className="settings-layout">
                <nav className="settings-nav" aria-label="Settings categories">
                    {CATEGORIES.map(({ id, label }) => (
                        <button
                            key={id}
                            type="button"
                            className={id === active.id ? "settings-nav-item active" : "settings-nav-item"}
                            aria-current={id === active.id ? "page" : undefined}
                            onClick={() => selectCategory(id)}
                        >
                            {label}
                        </button>
                    ))}
                </nav>

                <div className="settings-panel">
                    <Panel />
                </div>
            </div>
        </div>
    );
}
