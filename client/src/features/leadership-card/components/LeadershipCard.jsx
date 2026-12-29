
import { useEffect, useRef, useState } from "react";

import LeadershipCardFront from "./LeadershipCardFront";
import LeadershipCardBack from "./LeadershipCardBack";

const FLIP_DURATION = 800;
const FLIP_MIDPOINT = 400;

const LeadershipCard = ({ leader, card }) => {
  const [flipped, setFlipped] = useState(false);
  const [isFlipping, setIsFlipping] = useState(false);

  const midpointTimer = useRef(null);
  const finishTimer = useRef(null);

  useEffect(() => {
    return () => {
      clearTimeout(midpointTimer.current);
      clearTimeout(finishTimer.current);
    };
  }, []);

  const handleFlip = () => {
    if (isFlipping) return;

    setIsFlipping(true);

    midpointTimer.current = setTimeout(() => {
      setFlipped((previous) => !previous);
    }, FLIP_MIDPOINT);

    finishTimer.current = setTimeout(() => {
      setIsFlipping(false);
    }, FLIP_DURATION);
  };

  const handleKeyDown = (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      handleFlip();
    }
  };

  return (
    <div className="leadership-card-wrapper">
      <div
        className={`leadership-card ${
          flipped ? "showing-back" : "showing-front"
        } ${isFlipping ? "is-flipping" : ""}`}
        onClick={handleFlip}
        onKeyDown={handleKeyDown}
        role="button"
        tabIndex={0}
        aria-label={
          flipped
            ? "Leadership card back. Click to view front."
            : "Leadership card front. Click to view back."
        }
        aria-pressed={flipped}
      >
        <div className="leadership-card-face">
          {flipped ? (
            <LeadershipCardBack
              leader={leader}
              card={card}
            />
          ) : (
            <LeadershipCardFront leader={leader} />
          )}
        </div>
      </div>

      <p className="leadership-card-flip-hint">
        Click the card to {flipped ? "view the front" : "view the back"}
      </p>
    </div>
  );
};

export default LeadershipCard;
