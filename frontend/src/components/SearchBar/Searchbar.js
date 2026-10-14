import { useState } from "react";
import "./Searchbar.css";

function Searchbar({ onSearch }) {
    const [query, setQuery] = useState("");

    const handleSearch = () => {
        if (onSearch) onSearch(query);
    };

    return (
        <div className="searchbar">
            {/* Search icon on the left */}
            <svg
                className="searchbar-icon"
                viewBox="0 0 24 24"
                width="18"
                height="18"
                aria-hidden="true"
            >
                <circle
                    cx="10.5"
                    cy="10.5"
                    r="6.5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                />
                <line
                    x1="15.5"
                    y1="15.5"
                    x2="21"
                    y2="21"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                />
            </svg>

            {/* "Search" word in the middle */}
            <input
                className="searchbar-input"
                type="text"
                placeholder="Search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={(event) => {
                    if (event.key === "Enter") handleSearch();
                }}
            />

            {/* Triangular arrow pointing right — appears after any input */}
            {query.length > 0 && (
                <button
                    type="button"
                    className="searchbar-arrow"
                    onClick={handleSearch}
                    aria-label="Search"
                >
                    <svg
                        viewBox="0 0 12 12"
                        width="12"
                        height="12"
                        aria-hidden="true"
                    >
                        <path d="M3 1.5 L10 6 L3 10.5 Z" fill="currentColor" />
                    </svg>
                </button>
            )}
        </div>
    );
}

export default Searchbar;
