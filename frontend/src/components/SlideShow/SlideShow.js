import { Children, useEffect, useLayoutEffect, useRef, useState } from "react";
import "./SlideShow.css";

/* The slide show advances on its own every 4 seconds. */
const AUTO_ADVANCE_MS = 4000;

/* Short white light beams shining from the bottom of the centered item.
   Only the angle changes per beam; length/speed live in the CSS. */
const BEAM_ANGLES = ["-34deg", "-17deg", "0deg", "17deg", "34deg"];
const BEAM_DELAYS = ["0s", "-0.9s", "-0.4s", "-1.3s", "-0.7s"];

/* Box that holds the slide show: a big centered item with the previous
   item on its left and the next item on its right. Every 4 seconds the
   items shift one position to the left (looping at the end of the list),
   and arrows let the user step through the items manually. */
function ItemsHolder({
  children,
  title,
  backgroundImage,
  titleBackgroundImage,
}) {
  const items = Children.toArray(children);
  const count = items.length;

  const [index, setIndex] = useState(0);
  const [travel, setTravel] = useState(0);
  const stageRef = useRef(null);

  /* Keep the index valid even if the children list shrinks. */
  const current = count > 0 ? ((index % count) + count) % count : 0;

  /* Auto-advance every 4 seconds. Because `index` is a dependency, the
       timer also restarts after a manual arrow click, so the user always
       gets the full 4 seconds before the next automatic switch. */
  useEffect(() => {
    if (count <= 1) return undefined;

    const timerId = window.setInterval(() => {
      setIndex((prev) => prev + 1);
    }, AUTO_ADVANCE_MS);

    return () => window.clearInterval(timerId);
  }, [count, index]);

  const step = (direction) => {
    setIndex((prev) => prev + direction);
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

  if (count === 0) {
    return (
      <div className="slide-show">
        {title && (
          <div className="slide-show-title-row">
            <h2
              className={
                titleBackgroundImage
                  ? "items-holder-title-bg"
                  : "items-holder-title"
              }
              style={
                titleBackgroundImage
                  ? { backgroundImage: `url("${titleBackgroundImage}")` }
                  : undefined
              }
            >
              {title}
            </h2>
          </div>
        )}

        <div className="items-holder" />
      </div>
    );
  }

  const prevItem = items[(current - 1 + count) % count];
  const nextItem = items[(current + 1) % count];

  return (
    <div className="slide-show">
      {title && (
        <div className="slide-show-title-row">
          <h2
            className={
              titleBackgroundImage
                ? "items-holder-title-bg"
                : "items-holder-title"
            }
            style={
              titleBackgroundImage
                ? { backgroundImage: `url("${titleBackgroundImage}")` }
                : undefined
            }
          >
            {title}
          </h2>
        </div>
      )}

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
          style={{ "--travel": `${travel}px` }}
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

          {/* Center item — the big one, with the light beams. */}
          <div className="items-holder-slot items-holder-slot-center">
            <div
              className="items-holder-slot-content"
              key={`center-${current}`}
            >
              {items[current]}
            </div>

            <div className="items-holder-beams" aria-hidden="true">
              <span className="items-holder-beam-glow" />
              {BEAM_ANGLES.map((angle, beamIndex) => (
                <span
                  key={angle}
                  className="items-holder-beam"
                  style={{
                    "--angle": angle,
                    animationDelay: BEAM_DELAYS[beamIndex],
                  }}
                />
              ))}
            </div>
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
      </div>
    </div>
  );
}

export default ItemsHolder;
