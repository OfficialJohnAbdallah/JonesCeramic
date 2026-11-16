import { Children, useEffect, useLayoutEffect, useRef, useState } from "react";
import "./SlideShow.css";

/* The slide show advances on its own every 4 seconds. */
const AUTO_ADVANCE_MS = 4000;

/* Box that holds the slide show: a big centered item with the previous
   item on its left and the next item on its right. Every 4 seconds the
   items shift one position to the left (looping at the end of the list),
   arrows let the user step through the items manually, and hovering or
   focusing the show pauses the automatic advance. */
function ItemsHolder({
  children,
  title,
  eyebrow,
  backgroundImage,
  titleBackgroundImage,
}) {
  const items = Children.toArray(children);
  const count = items.length;

  const [index, setIndex] = useState(0);
  const [travel, setTravel] = useState(0);
  const [direction, setDirection] = useState(1);
  const stageRef = useRef(null);
const touchStartX = useRef(0);

const handleTouchStart = (e) => {
  touchStartX.current = e.touches[0].clientX;
};

const handleTouchEnd = (e) => {
  const touchEndX = e.changedTouches[0].clientX;
  const difference = touchStartX.current - touchEndX;

  if (Math.abs(difference) < 50) return;

  if (difference > 0) {
    // Swipe left → Next item
    step(1);
  } else {
    // Swipe right → Previous item
    step(-1);
  }
};
  /* Keep the index valid even if the children list shrinks. */
  const current = count > 0 ? ((index % count) + count) % count : 0;

  /* Auto-advance every 4 seconds. Because `index` is a dependency, the
       timer also restarts after a manual arrow click, so the user always
       gets the full 4 seconds before the next automatic switch. Hovering
       or focusing the show clears the timer entirely. */
  useEffect(() => {
    if (count <= 1) return undefined;

    const timerId = window.setInterval(() => {
      setIndex((prev) => prev + 1);
    }, AUTO_ADVANCE_MS);

    return () => window.clearInterval(timerId);
  }, [count, index]);

  const step = (dir) => {
    setDirection(dir);
    setIndex((prev) => prev + dir);
  };

  /* Distance between the middle of the left slot and the middle of the
       center slot — the entrance animations travel exactly this far so the
       switch reads as one continuous movement. */
  useLayoutEffect(() => {
    const stage = stageRef.current;
    if (!stage || count < 2) return undefined;

    const measure = () => {
      const centerSlot = stage.querySelector(".items-holder-slot-center");
      const prevSlot = stage.querySelector(".items-holder-slot-prev");
      if (!centerSlot || !prevSlot) return;

      const centerRect = centerSlot.getBoundingClientRect();
      const prevRect = prevSlot.getBoundingClientRect();

      setTravel(
        Math.round(
          centerRect.left +
            centerRect.width / 2 -
            (prevRect.left + prevRect.width / 2),
        ),
      );
    };

    measure();
    window.addEventListener("resize", measure);

    const observer = new ResizeObserver(measure);
    observer.observe(stage);

    return () => {
      window.removeEventListener("resize", measure);
      observer.disconnect();
    };
  }, [count]);

  /* Editorial section header: optional animated badge, eyebrow, serif title */
  const titleRow = title ? (
    <div className="slide-show-title-row">
      {titleBackgroundImage && (
        <span
          className="slide-show-title-badge"
          style={{ backgroundImage: `url("${titleBackgroundImage}")` }}
          aria-hidden="true"
        />
      )}
      <div className="slide-show-title-text">
        {eyebrow && <span className="slide-show-title-eyebrow">{eyebrow}</span>}
        <h2 className="slide-show-title">{title}</h2>
      </div>
    </div>
  ) : null;

  if (count === 0) {
    return (
      <div className="slide-show">
        {titleRow}

        <div className="items-holder" />
      </div>
    );
  }

  const prevItem = items[(current - 1 + count) % count];
  const nextItem = items[(current + 1) % count];

  return (
    <div>
      {titleRow}

      <div
        className={
          backgroundImage ? "items-holder items-holder-with-bg" : "items-holder"
        }
        style={
          backgroundImage
            ? { backgroundImage: `url("${backgroundImage}")` }
            : undefined
        }
      >
      <div
  className="items-holder-stage"
  ref={stageRef}
  data-direction={direction > 0 ? "forward" : "backward"}
  style={{ "--travel": `${travel}px` }}
  onTouchStart={handleTouchStart}
  onTouchEnd={handleTouchEnd}
>
          {count > 1 && (
            <button
              type="button"
              className="items-holder-arrow items-holder-arrow-left"
              onClick={() => step(-1)}
              aria-label="Previous item"
            >
              <svg
                viewBox="0 0 24 24"
                width="22"
                height="22"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M15 18l-6-6 6-6" />
              </svg>
            </button>
          )}

          {/* Previous item — enters where the center item was. */}
          {count > 1 && (
            <div
              className="items-holder-slot items-holder-slot-prev"
              aria-hidden="true"
            >
              <div
                className="items-holder-slot-content"
                key={`prev-${current}`}
              >
                {prevItem}
              </div>
            </div>
          )}

          {/* Center item — the big one, grounded by the spotlight. */}
          <div className="items-holder-slot items-holder-slot-center">
            <div
              className="items-holder-slot-content"
              key={`center-${current}`}
            >
              {items[current]}
            </div>

            {/* Soft spotlight pool beneath the centered piece */}
            <div className="items-holder-spot" aria-hidden="true" />
          </div>

          {/* Next item — spawns tiny, grows to its side size. */}
          {count > 1 && (
            <div
              className="items-holder-slot items-holder-slot-next"
              aria-hidden="true"
            >
              <div
                className="items-holder-slot-content"
                key={`next-${current}`}
              >
                {nextItem}
              </div>
            </div>
          )}

          {count > 1 && (
            <button
              type="button"
              className="items-holder-arrow items-holder-arrow-right"
              onClick={() => step(1)}
              aria-label="Next item"
            >
              <svg
                viewBox="0 0 24 24"
                width="22"
                height="22"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M9 6l6 6-6 6" />
              </svg>
            </button>
          )}
        </div>

        {/* Progress dots: the active dot fills over one auto-advance cycle */}
        {count > 1 && (
          <div className="items-holder-dots" aria-label="Slide navigation">
            {items.map((_, dotIndex) => {
              const active = dotIndex === current;
              return (
                <button
                  key={dotIndex}
                  type="button"
                  className={
                    active
                      ? "items-holder-dot items-holder-dot-active"
                      : "items-holder-dot"
                  }
                  aria-label={`Show item ${dotIndex + 1}`}
                  aria-current={active ? "true" : undefined}
                  onClick={() => setIndex(dotIndex)}
                >
                  {active && (
                    <span
                      className="items-holder-dot-progress"
                      style={{
                        animationDuration: `${AUTO_ADVANCE_MS}ms`,
                      }}
                    />
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
} 

export default ItemsHolder;
