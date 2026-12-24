import { useEffect, useRef, useState } from "react";
import type { ComponentProps, FormEvent, ReactNode } from "react";
import type { Person } from "./avatars";

/** One moment AI picked. Never changed by anything the family does. */
export type Suggestion = {
  id: string;
  /** AI's own score, 0 to 1. Used to choose the state, never shown as a number. */
  conf: number;
  /** null when naming it wrong could hurt. The card then shows the time instead. */
  title: string | null;
  /** The tape's own label. */
  tape: string;
  /** When it starts, such as "31:50". */
  at: string;
  seconds: number;
  picture: { src: string; focus: string };
};

/** What the family did. Sits on top of the suggestion. */
export type Review = {
  status?: "confirmed" | "changed" | "hidden";
  by?: Person;
  words?: string;
  /** The review to go back to when a hidden card is shown again. */
  before?: Review;
};

export type CardStatus = "suggested" | "low" | "confirmed" | "changed" | "hidden";
type ActionId = "keep" | "rename" | "hide" | "undo" | "show";
type Variant = "solid" | "outline" | "text";

const ACTIONS: Record<ActionId, { label: string; variant: Variant }> = {
  keep: { label: "Keep", variant: "solid" },
  rename: { label: "Rename", variant: "outline" },
  show: { label: "Show again", variant: "outline" },
  hide: { label: "Hide", variant: "text" },
  undo: { label: "Undo", variant: "text" },
};

/* 16 by 16 line drawings. */
const CHECK = <path d="M3.5 8.5l3 3 6-7" />;
const PENCIL = <path d="M3 13l.7-2.9 7-7 2.2 2.2-7 7z" />;
const EYE_OFF = <path d="M2 8s2.2-4 6-4 6 4 6 4-2.2 4-6 4-6-4-6-4zM3 13L13 3" />;

/* To add a state: add it to CardStatus, then add one entry here.
   When the family has acted, the person comes right after the credit.
   The mark is an outline while it is AI's word, and solid once the family decides. */
const VIEWS: Record<CardStatus, { credit: string; mark: ReactNode; actions: ActionId[] }> = {
  suggested: { credit: "Picked by the AI", mark: "AI", actions: ["keep", "rename", "hide"] },
  low: { credit: "Picked by the AI · Might be wrong", mark: "?", actions: ["keep", "rename", "hide"] },
  confirmed: { credit: "Picked by the AI, kept by", mark: CHECK, actions: ["rename", "hide", "undo"] },
  changed: { credit: "Named by", mark: PENCIL, actions: ["rename", "hide", "undo"] },
  hidden: { credit: "Hidden for everyone by", mark: EYE_OFF, actions: ["show"] },
};

const VARIANTS: Record<Variant, string> = {
  solid: "border-ink bg-ink px-3.5 text-on-ink enabled:hover:bg-ink-hover",
  outline: "border-line bg-paper px-3.5 text-ink enabled:hover:bg-surface-2",
  text: "border-transparent bg-transparent px-3 text-text-2 enabled:hover:bg-surface-2 enabled:hover:text-ink",
};

const FOCUS = "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-text-2";

function CardButton({ variant, ...props }: { variant: Variant } & ComponentProps<"button">) {
  return (
    <button
      type="button"
      {...props}
      className={`inline-flex min-h-tap cursor-pointer items-center justify-center rounded-control border border-solid py-2 font-sans text-body font-medium transition-colors duration-180 ease-settle disabled:cursor-default disabled:opacity-45 motion-reduce:transition-none ${FOCUS} ${VARIANTS[variant]}`}
    />
  );
}

function Mark({ family, children }: { family: boolean; children: ReactNode }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-flex h-6 min-w-6 flex-none items-center justify-center rounded-chip border border-solid px-1 text-caption leading-none font-semibold ${family ? "border-ink bg-ink text-on-ink" : "border-edge bg-paper text-ink"}`}
    >
      {typeof children === "string" ? (
        children
      ) : (
        <svg viewBox="0 0 16 16" className="block size-3.5 fill-none stroke-current stroke-2" strokeLinecap="round" strokeLinejoin="round">
          {children}
        </svg>
      )}
    </span>
  );
}

/** What the family decided wins. Otherwise it depends on how sure AI is. */
export function statusOf(suggestion: Suggestion, review: Review): CardStatus {
  return review.status ?? (suggestion.conf >= 0.8 ? "suggested" : "low");
}

type Props = {
  suggestion: Suggestion;
  review: Review;
  /** The family member using the card. */
  actor: Person;
  /** Show who in the family acted by name, or by picture. Screen readers always hear the name. */
  personAs?: "name" | "picture";
  /** Save the review, and read `message` aloud in the page's live region. */
  onReview: (review: Review, message: string) => void;
};

export function SuggestionCard({ suggestion: s, review, actor, personAs = "name", onReview }: Props) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const cardRef = useRef<HTMLElement>(null);
  const status = statusOf(s, review);
  const before = useRef({ status, editing });

  const view = VIEWS[status];
  const credit = review.by ? `${view.credit} ${review.by.name}` : view.credit;
  const title = review.words ?? s.title ?? `A moment at ${s.at}`;
  const fieldId = `card-${s.id}`;

  /* After an action the pressed button is gone, so focus moves to the card. */
  useEffect(() => {
    const was = before.current;
    before.current = { status, editing };
    if (!editing && (was.status !== status || was.editing)) cardRef.current?.focus({ preventScroll: true });
  }, [status, editing]);

  const save = (event: FormEvent) => {
    event.preventDefault();
    const words = draft.trim();
    if (!words) return;
    setEditing(false);
    if (words === (review.words ?? s.title)) return; /* same name, so nothing to credit */
    onReview({ status: "changed", words, by: actor }, `Saved. Named by ${actor.name}.`);
  };
  const run: Record<ActionId, () => void> = {
    keep: () => onReview({ status: "confirmed", by: actor }, `Kept by ${actor.name}.`),
    rename: () => {
      setDraft(review.words ?? s.title ?? "");
      setEditing(true);
    },
    hide: () => onReview({ ...review, status: "hidden", by: actor, before: review }, "Hidden for everyone. The tape hasn't changed."),
    show: () => onReview(review.before ?? {}, "Shown again."),
    undo: () => onReview({}, "Undone. Back to AI's suggestion."),
  };

  return (
    <article
      ref={cardRef}
      tabIndex={-1}
      aria-label={`${title}. ${credit}`}
      className={`@container box-border w-full rounded-card border bg-paper p-4 font-sans text-ink ${status === "low" ? "border-dashed border-edge" : "border-solid border-line"} ${FOCUS}`}
    >
      <div className="flex items-start gap-3.5">
        <div className="relative aspect-video w-30 flex-none @max-sm:w-22 overflow-hidden rounded-control bg-surface">
          <img
            src={s.picture.src}
            alt=""
            className={`block size-full object-cover ${status === "hidden" ? "opacity-40" : ""}`}
            style={{ objectPosition: s.picture.focus }}
          />
          <span className="absolute right-1.5 bottom-1.5 rounded-chip bg-film/80 px-1.5 py-px text-caption font-medium text-on-ink">
            <span className="sr-only">Starts at </span>
            {s.at}
          </span>
        </div>
        <div className="min-w-0 flex-1">
          <h2 className={`m-0 text-lead leading-snug font-medium tracking-normal break-words ${review.words ? "font-family-words" : "font-sans"}`}>{title}</h2>
          <p className="mx-0 mt-1.5 mb-0 flex items-start gap-2 text-caption font-medium text-ink">
            <Mark family={review.status !== undefined}>{view.mark}</Mark>
            <span className="min-w-0 pt-0.5">
              {review.by && personAs === "picture" ? (
                <>
                  {view.credit}{" "}
                  <img src={review.by.avatar} alt={review.by.name} className="-my-1 inline-block size-6 rounded-full object-cover align-middle" />
                </>
              ) : (
                credit
              )}
            </span>
          </p>
          <p className="mx-0 mt-1.5 mb-0 text-caption text-text-2">
            {status === "changed" && s.title ? `AI called it “${s.title}”` : `${s.tape} · ${s.seconds} seconds`}
          </p>
        </div>
      </div>

      {editing ? (
        <form className="mt-4" onSubmit={save}>
          <label htmlFor={fieldId} className="mb-1.5 block text-caption font-medium text-text-2">
            New name
          </label>
          <input
            id={fieldId}
            value={draft}
            autoFocus
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Escape") setEditing(false);
            }}
            className={`m-0 box-border block min-h-tap w-full rounded-control border border-solid border-edge bg-paper px-3.5 py-2.5 font-family-words text-body text-ink ${FOCUS}`}
          />
          <div className="mt-3 flex flex-wrap gap-2">
            <CardButton type="submit" variant="solid" disabled={!draft.trim()}>
              Save
            </CardButton>
            <CardButton variant="text" onClick={() => setEditing(false)}>
              Cancel
            </CardButton>
          </div>
        </form>
      ) : (
        <div className="mt-4 flex flex-wrap gap-2">
          {view.actions.map((id) => (
            <CardButton key={id} variant={ACTIONS[id].variant} aria-label={`${ACTIONS[id].label}: ${title}`} onClick={run[id]}>
              {ACTIONS[id].label}
            </CardButton>
          ))}
        </div>
      )}
    </article>
  );
}
