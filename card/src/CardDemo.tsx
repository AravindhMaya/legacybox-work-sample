import { useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { STATES } from "./examples";
import { KATE } from "./avatars";
import { statusOf, SuggestionCard } from "./SuggestionCard";
import type { CardStatus, Review, Suggestion } from "./SuggestionCard";

type PersonAs = "name" | "picture";
type TextSize = "regular" | "large";

type LiveCardProps = {
  suggestion: Suggestion;
  start: Review;
  personAs: PersonAs;
  onChange: (status: CardStatus, message: string) => void;
};

const CHOICE =
  "min-h-11 cursor-pointer rounded-control border border-solid border-line bg-paper px-2.5 py-2 font-sans text-caption font-medium text-text-2 hover:bg-surface-2 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-text-2";

/** One card that remembers what the family did to it. */
function LiveCard({ suggestion, start, personAs, onChange }: LiveCardProps) {
  const [review, setReview] = useState(start);
  return (
    <SuggestionCard
      suggestion={suggestion}
      review={review}
      actor={KATE}
      personAs={personAs}
      onReview={(next, message) => {
        setReview(next);
        onChange(statusOf(suggestion, next), message);
      }}
    />
  );
}

type ChoiceProps<T extends string> = { label: string; options: Record<T, string>; value: T; onPick: (value: T) => void };

/** A labelled row of buttons where one is always on. */
function Choice<T extends string>({ label, options, value, onPick }: ChoiceProps<T>) {
  return (
    <div role="group" aria-label={label} className="mt-4 flex flex-wrap items-center gap-1.5">
      <span aria-hidden="true" className="mr-1.5 text-caption font-medium text-text-2">
        {label}
      </span>
      {(Object.keys(options) as T[]).map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={value === option}
          onClick={() => onPick(option)}
          className={`${CHOICE} aria-pressed:border-edge aria-pressed:bg-surface-2 aria-pressed:text-ink`}
        >
          {options[option]}
        </button>
      ))}
    </div>
  );
}

/** The state switch and its live cards. `announce` reads a message aloud. */
export function CardDemo({ announce }: { announce: (message: string) => void }) {
  const [picked, setPicked] = useState(STATES[0]);
  const [current, setCurrent] = useState<CardStatus>("suggested");
  const [personAs, setPersonAs] = useState<PersonAs>("name");
  const [textSize, setTextSize] = useState<TextSize>("regular");
  const [round, setRound] = useState(0);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);

  const pick = (index: number) => {
    setPicked(STATES[index]);
    setCurrent(STATES[index].id);
    setRound((n) => n + 1); /* start again from fresh cards */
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
            className={`${CHOICE} aria-checked:border-edge aria-checked:bg-surface-2 aria-checked:text-ink`}
          >
            {state.label}
          </button>
        ))}
      </div>
      <div data-text-size={textSize} className="flex max-w-120 flex-col gap-4">
        {picked.examples.map(({ suggestion, review }) => (
          <LiveCard
            key={`${round}-${suggestion.id}`}
            suggestion={suggestion}
            start={review}
            personAs={personAs}
            onChange={(status, message) => {
              /* With two cards on show, one change does not move the switch. */
              if (picked.examples.length === 1) setCurrent(status);
              announce(message);
            }}
          />
        ))}
      </div>
      <Choice label="Text size" options={{ regular: "Regular", large: "Larger, for Maureen" }} value={textSize} onPick={setTextSize} />
      {/* Only the family's states show a person. */}
      {current !== "suggested" && current !== "low" && (
        <Choice label="Show the person as" options={{ name: "Name", picture: "Picture" }} value={personAs} onPick={setPersonAs} />
      )}
    </div>
  );
}
