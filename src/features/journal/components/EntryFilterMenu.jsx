import { useEffect, useRef, useState } from "react";

import { EMPTY_FILTERS, MONTHS, SEASONS, DATE_RANGES, countActiveFilters } from "../entryFilters.js";

/*
Filter icon button that opens a small panel of filter dropdowns.
    - filters / onChange: the current filters and a setter (see entryFilters.js)
    - speciesTypes: the species type options to offer
The panel closes on Escape, or on a click outside it.
*/
export default function EntryFilterMenu({ filters, onChange, speciesTypes }) {
    const [open, setOpen] = useState(false);
    const menuRef = useRef(null);
    const buttonRef = useRef(null);
    const activeCount = countActiveFilters(filters);

    useEffect(() => {
        if (!open) return;

        function handleClickOutside(e) {
            if (!menuRef.current?.contains(e.target)) setOpen(false);
        }
        function handleKeyDown(e) {
            if (e.key === "Escape") {
                setOpen(false);
                buttonRef.current?.focus();
            }
        }

        document.addEventListener("mousedown", handleClickOutside);
        document.addEventListener("keydown", handleKeyDown);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, [open]);

    function setFilter(name, value) {
        onChange({ ...filters, [name]: value });
    }

    return (
        <div className="journal-filter" ref={menuRef}>
            <button
                ref={buttonRef}
                type="button"
                className="journal-tool-button"
                title="Filter entries"
                aria-label={activeCount ? `Filter entries (${activeCount} active)` : "Filter entries"}
                aria-expanded={open}
                aria-controls="journal-filter-panel"
                onClick={() => setOpen(!open)}
            >
                {/* funnel */}
                <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor"
                    strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M3 4h18l-7 8.5V19l-4 2v-8.5L3 4z" />
                </svg>

                {activeCount > 0 && (
                    <span className="journal-filter-badge" aria-hidden="true">{activeCount}</span>
                )}
            </button>

            {open && (
                <div id="journal-filter-panel" className="journal-filter-panel" role="group" aria-label="Filters">

                    <label htmlFor="filter-month">Month</label>
                    <select id="filter-month" value={filters.month}
                        onChange={(e) => setFilter("month", e.target.value)}>
                        <option value="">Any month</option>
                        {MONTHS.map((name, i) => (
                            <option key={name} value={i}>{name}</option>
                        ))}
                    </select>

                    <label htmlFor="filter-season">Season</label>
                    <select id="filter-season" value={filters.season}
                        onChange={(e) => setFilter("season", e.target.value)}>
                        <option value="">Any season</option>
                        {Object.entries(SEASONS).map(([value, { label }]) => (
                            <option key={value} value={value}>{label}</option>
                        ))}
                    </select>

                    <label htmlFor="filter-species-type">Species type</label>
                    <select id="filter-species-type" value={filters.speciesType}
                        onChange={(e) => setFilter("speciesType", e.target.value)}>
                        <option value="">Any type</option>
                        {speciesTypes.map((type) => (
                            <option key={type} value={type}>{type}</option>
                        ))}
                    </select>

                    <label htmlFor="filter-date-range">Date found</label>
                    <select id="filter-date-range" value={filters.dateRange}
                        onChange={(e) => setFilter("dateRange", e.target.value)}>
                        <option value="">Any time</option>
                        {Object.entries(DATE_RANGES).map(([value, label]) => (
                            <option key={value} value={value}>{label}</option>
                        ))}
                    </select>

                    <button
                        type="button"
                        className="journal-filter-clear"
                        onClick={() => onChange(EMPTY_FILTERS)}
                        disabled={activeCount === 0}
                    >
                        Clear filters
                    </button>
                </div>
            )}
        </div>
    );
}
