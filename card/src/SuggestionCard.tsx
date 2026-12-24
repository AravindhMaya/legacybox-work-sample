import { useEffect, useRef, useState } from "react";
import type { ComponentProps, FormEvent } from "react";

/** What AI said. Never changed by anything the family does. */
export type Suggestion = {
  id: string;
  /** AI's own score, 0 to 1. Used to choose the state, never shown as a number. */
  conf: number;
  /** null when naming it wrong could hurt. The card then asks instead. */
  title: string | null;
  where: string;
  /** What AI found on the tape. Shown when it can't name the day. */
  evidence?: string;
};

/** What the family did. Sits on top of the suggestion. */
export type Review = {
  status?: "confirmed" | "changed" | "hidden";
  by?: string;
  words?: string;
  /** The review to go back to when a hidden card is shown again. */
  before?: Review;
};

export type CardStatus = "suggested" | "low" | "confirmed" | "changed" | "hidden";
type ActionId = "keep" | "write" | "rename" | "edit" | "hide" | "undo" | "show";
type Variant = "solid" | "outline" | "text";

const ACTIONS: Record<ActionId, { label: string; variant: Variant }> = {
  keep: { label: "Keep", variant: "solid" },
  write: { label: "Write it", variant: "solid" },
  rename: { label: "Rename", variant: "outline" },
  edit: { label: "Edit", variant: "outline" },
  show: { label: "Show again", variant: "outline" },
  hide: { label: "Hide", variant: "text" },
  undo: { label: "Undo", variant: "text" },
};

/* To add a state: add it to CardStatus, then add one entry here. */
const VIEWS: Record<CardStatus, { credit: (r: Review, s: Suggestion) => string; actions: (s: Suggestion) => ActionId[]; border: string }> = {
  suggested: { credit: () => "Picked by AI", actions: () => ["keep", "rename", "hide"], border: "border-dashed border-edge" },
  low: {
    credit: (_, s) => (s.title ? "Picked by AI, might be wrong" : "AI isn't sure what this day was."),
    actions: (s) => (s.title ? ["keep", "rename", "hide"] : ["write", "hide"]),
    border: "border-dashed border-edge",
  },
  confirmed: { credit: (r) => `Picked by AI, kept by ${r.by}`, actions: () => ["rename", "hide", "undo"], border: "border-solid border-line" },
  changed: {
    credit: (r, s) => (s.title ? `Named by ${r.by}` : `Described by ${r.by}`),
    actions: () => ["edit", "hide", "undo"],
    border: "border-solid border-line",
  },
  hidden: { credit: (r) => `Hidden for everyone by ${r.by}`, actions: () => ["show"], border: "border-solid border-line" },
};

const VARIANTS: Record<Variant, string> = {
  solid: "border-ink bg-ink px-3.5 text-on-ink enabled:hover:bg-ink-hover",
  outline: "border-line bg-paper px-3.5 text-ink enabled:hover:bg-surface-2",
  text: "border-transparent bg-transparent px-3 text-text-2 enabled:hover:bg-surface-2 enabled:hover:text-ink",
};

const FOCUS = "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-text-2";
const FIELD = `m-0 block w-full rounded-control border border-solid border-edge bg-paper px-3.5 py-2.5 font-family-words text-body text-ink ${FOCUS}`;

function CardButton({ variant, ...props }: { variant: Variant } & ComponentProps<"button">) {
  return (
    <button
      type="button"
      {...props}
      className={`inline-flex min-h-tap cursor-pointer items-center justify-center rounded-control border border-solid py-2 font-sans text-body font-medium transition-colors duration-180 ease-settle disabled:cursor-default disabled:opacity-45 motion-reduce:transition-none ${FOCUS} ${VARIANTS[variant]}`}
    />
  );
}

type Props = {
  suggestion: Suggestion;
  review: Review;
  /** The family member using the card. */
  actor: string;
  /** Save the review, and read `message` aloud in the page's live region. */
  onReview: (review: Review, message: string) => void;
};

/** What the family decided wins. Otherwise it depends on how sure AI is. */
export function statusOf(s: Suggestion, review: Review): CardStatus {
  return review.status ?? (s.conf >= 0.8 && s.title ? "suggested" : "low");
}

export function SuggestionCard({ suggestion: s, review, actor, onReview }: Props) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const cardRef = useRef<HTMLElement>(null);
  const mounted = useRef(false);

  const status = statusOf(s, review);
  const view = VIEWS[status];
  const credit = view.credit(review, s);
  const title = review.words ?? s.title ?? "What was this day?";

  /* After an action the pressed button is gone, so focus moves to the card. */
  useEffect(() => {
    if (mounted.current && !editing) cardRef.current?.focus();
    mounted.current = true;
  }, [status, editing]);

  const edit = () => {
    setDraft(review.words ?? s.title ?? "");
    setEditing(true);
  };
  const save = (event: FormEvent) => {
    event.preventDefault();
    const words = draft.trim();
    if (!words) return;
    onReview({ status: "changed", words, by: actor }, `Saved. ${s.title ? "Named" : "Described"} by ${actor}.`);
    setEditing(false);
  };
  const run: Record<ActionId, () => void> = {
    keep: () => onReview({ status: "confirmed", by: actor }, `Kept by ${actor}.`),
    hide: () => onReview({ ...review, status: "hidden", by: actor, before: review }, "Hidden for everyone. The tape hasn't changed."),
    show: () => onReview(review.before ?? {}, "Shown again."),
    undo: () => onReview({}, "Undone. Back to AI's suggestion."),
    rename: edit,
    edit,
    write: edit,
  };

  const field = {
    id: `card-${s.id}`,
    value: draft,
    autoFocus: true,
    onChange: (event: { target: { value: string } }) => setDraft(event.target.value),
  };

  return (
    <article
      ref={cardRef}
      tabIndex={-1}
      aria-label={`${title}. ${credit}`}
      className={`box-border max-w-120 rounded-card border bg-paper px-6 py-5.5 font-sans text-ink ${view.border} ${FOCUS}`}
    >
      <p className="m-0 flex min-h-6.5 items-center gap-2 text-caption text-text-2">
        {review.by && (
          <span aria-hidden="true" className="inline-flex size-6.5 flex-none items-center justify-center rounded-full bg-family-tint font-semibold text-family">
            {review.by[0]}
          </span>
        )}
        {credit}
      </p>

      {editing ? (
        <form
          className="mt-3"
          onSubmit={save}
          onKeyDown={(event) => {
            if (event.key === "Escape") setEditing(false);
          }}
        >
          <label htmlFor={field.id} className="mb-1.5 block text-caption font-medium text-text-2">
            {s.title ? "New name" : "What was this day?"}
          </label>
          {s.title ? <input {...field} className={`${FIELD} min-h-tap`} /> : <textarea {...field} rows={3} className={`${FIELD} min-h-30 resize-y`} />}
          <div className="mt-4 flex flex-wrap gap-2">
            <CardButton type="submit" variant="solid" disabled={!draft.trim()}>
              Save
            </CardButton>
            <CardButton variant="text" onClick={() => setEditing(false)}>
              Cancel
            </CardButton>
          </div>
        </form>
      ) : (
        <>
          <h2 className={`mx-0 mt-2 mb-0 text-section leading-[1.3] font-semibold tracking-[-0.01em] break-words ${review.words ? "font-family-words" : "font-sans"}`}>
            {title}
          </h2>
          <p className="mx-0 mt-1 mb-0 text-caption text-text-2">{s.where}</p>
          {status === "low" && s.evidence && <p className="mx-0 mt-2.5 mb-0 text-body text-ink">{s.evidence}</p>}
          {status === "changed" && s.title && <p className="mx-0 mt-2.5 mb-0 text-body text-ink">AI called it “{s.title}”.</p>}
          <div className="mt-4 flex flex-wrap gap-2">
            {view.actions(s).map((id) => (
              <CardButton key={id} variant={ACTIONS[id].variant} aria-label={`${ACTIONS[id].label}: ${title}`} onClick={run[id]}>
                {ACTIONS[id].label}
              </CardButton>
            ))}
          </div>
        </>
      )}
    </article>
  );
}
