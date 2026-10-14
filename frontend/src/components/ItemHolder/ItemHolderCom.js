import { useState } from "react";
import "./ItemHolderCom.css";

function ItemsHolder({ children, title }) {
    const [expanded, setExpanded] = useState(false);

    return (
        <div className="items-holder-wrapper">
            {title && (
                <h2 className="items-holder-title">{title}</h2>
            )}
            <div style={{marginTop :-30 }}></div>
            <div
                className={ 
                    expanded
                        ? "items-holder items-holder-expanded"
                        : "items-holder"
                }
            >
                {children}
            </div>
            <button
                type="button"
                className={
                    expanded
                        ? "items-holder-toggle toggle-open"
                        : "items-holder-toggle"
                }
                onClick={() => setExpanded(!expanded)}
                aria-label={expanded ? "Show fewer items" : "Show more items"}
                title={expanded ? "Show fewer items" : "Show more items"}
            >
                <svg
                    viewBox="0 0 24 24"
                    width="24"
                    height="24"
                    aria-hidden="true"
                >
                    <path
                        d="M6 9l6 6 6-6"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                </svg>
            </button>
        </div>
    );
}

export default ItemsHolder;
