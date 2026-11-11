import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import API from "../../apiConfig";
import "./Searchbar.css";

function Searchbar({ onSearch, debounceMs = 300 }) {
  const [query, setQuery] = useState("");
  const [items, setItems] = useState([]);
  const navigate = useNavigate();

  // Debounced search

  useEffect(() => {
    if (query.trim().length < 2) {
      setItems([]);
      return;
    }

    const controller = new AbortController();

    const timer = setTimeout(async () => {
      try {
        const response = await API.get(
          `item/search?search=${encodeURIComponent(query.trim())}`,
          {
            signal: controller.signal,
          },
        );

        setItems(response.data.items || []);
      } catch (error) {
        if (error.name !== "CanceledError") {
          console.error("Search error:", error);
          setItems([]);
        }
      }
    }, debounceMs);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, debounceMs]);

  const handleSearch = async () => {
    if (!query.trim()) return;
    if (query.trim().length >= 2 && items.length > 0) {
      navigate(`/item/${items[0]?.id}`);
    }
  };

  const handleItemClick = (itemId) => {
    navigate(`/item/${itemId}`);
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

      {query.length > 0 && (
        <button
          type="button"
          className="searchbar-arrow"
          onClick={handleSearch}
          aria-label="Search"
        >
          <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true">
            <path d="M3 1.5 L10 6 L3 10.5 Z" fill="currentColor" />
          </svg>
        </button>
      )}

      {items.length > 0 && (
        <div className="search-results-list">
          {items.map((item) => (
            <div
              key={item.id}
              className="search-result-item"
              onClick={() => handleItemClick(item.id)}
            >
              <div className="search-result-logo">
            <img
  src={`${new URL(API.defaults.baseURL).origin}/itemLogos/${item.logo_path}`}
  alt={item.name}
  width="40"
  height="40"
/>
              </div>
              <div className="search-result-info">
                <div className="search-result-name">{item.name}</div>
                <div className="search-result-desc">{item.description}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Searchbar;
