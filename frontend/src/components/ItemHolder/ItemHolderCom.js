import { Children, useLayoutEffect, useRef } from "react";
import "./ItemHolderCom.css";

/* The container always shows 5 items per row and at most 2 rows;
   the remaining items are reachable by scrolling inside the container. */
const COLUMNS = 5;
const ROWS = 2;

function ItemsHolder({ children, title, backgroundImage }) {
    const scrollRef = useRef(null);
    const childCount = Children.count(children);

    /* Cap the scroll area at exactly 2 rows so the 3rd row stays hidden
       until the user scrolls down. */
    useLayoutEffect(() => {
        const scrollArea = scrollRef.current;
        if (!scrollArea) return undefined;

        const fitToTwoRows = () => {
            const items = Array.from(scrollArea.children);
            const lastVisible = items[COLUMNS * ROWS - 1];

            /* 10 items or fewer: everything fits, no cap needed. */
            if (items.length <= COLUMNS * ROWS || !lastVisible) {
                scrollArea.style.maxHeight = "";
                return;
            }

            const styles = window.getComputedStyle(scrollArea);
            const boxTop = scrollArea.getBoundingClientRect().top;
            const height =
                lastVisible.getBoundingClientRect().bottom -
                boxTop +
                (parseFloat(styles.borderBottomWidth) || 0) +
                (parseFloat(styles.paddingBottom) || 0);

            scrollArea.style.maxHeight = `${height}px`;
        };

        fitToTwoRows();
        window.addEventListener("resize", fitToTwoRows);

        const observer = new ResizeObserver(fitToTwoRows);
        observer.observe(scrollArea);

        return () => {
            window.removeEventListener("resize", fitToTwoRows);
            observer.disconnect();
        };
    }, [childCount]);

    return (
        <div
            className={
                backgroundImage
                    ? "items-holder items-holder-with-bg"
                    : "items-holder"
            }
            style={
                backgroundImage
                    ? { backgroundImage: `url("${backgroundImage}")` }
                    : undefined
            }
        >
               {title && <h2 className="items-holder-title">{title}</h2>}
            {/* Title sits directly in the container, top-left — no wrapper */}
         

            <div className="items-holder-scroll" ref={scrollRef}>
                {children}
            </div>
        </div>
    );
}

export default ItemsHolder;
