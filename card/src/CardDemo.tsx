import { useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { EXAMPLES, STATES } from "./examples";
import { SuggestionCard } from "./SuggestionCard";
import type { Review } from "./SuggestionCard";

/** The state switch and one live card. `announce` reads a message aloud. */
export function CardDemo({ announce }: { announce: (message: string) => void }) {
  const [picked, setPicked] = useState(STATES[0]);
  const [review, setReview] = useState<Review>({});
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const suggestion = EXAMPLES[picked.example];
  const current = review.status ?? (picked.example === "dad" ? "low" : "suggested");

  const pick = (index: number) => {
    setPicked(STATES[index]);
    setReview(STATES[index].review);
    announce(`Showing: ${STATES[index].label}.`);
  };
  const onKeyDown = (event: KeyboardEvent, index: number) => {
    const last = STATES.length - 1;
    const next = { ArrowRight: index === last ? 0 : index + 1, ArrowLeft: index === 0 ? last : index - 1, Home: 0, End: last }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    pick(next);
    buttons.current[next]?.focus();
  };

  return (
    <div>
      <div role="radiogroup" aria-label="Card state" className="mb-5 flex flex-wrap gap-1.5">
        {STATES.map((state, index) => (
          <button
            key={state.id}
            type="button"
            role="radio"
            aria-checked={current === state.id}
            tabIndex={current === state.id ? 0 : -1}
            ref={(el) => {
              buttons.current[index] = el;
            }}
            onClick={() => pick(index)}
            onKeyDown={(event) => onKeyDown(event, index)}
            className="min-h-11 cursor-pointer rounded-control border border-solid border-line bg-paper px-2.5 py-2 font-sans text-caption font-medium text-text-2 hover:bg-surface-2 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-text-2 aria-checked:border-edge aria-checked:bg-surface-2 aria-checked:text-ink"
          >
            {state.label}
          </button>
        ))}
      </div>
      <SuggestionCard
        key={picked.id}
        suggestion={suggestion}
        review={review}
        actor="Kate"
        onReview={(next, message) => {
          setReview(next);
          announce(message);
        }}
      />
    </div>
  );
}
