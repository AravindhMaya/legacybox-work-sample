import type { CardStatus, Review, Suggestion } from "./SuggestionCard";
import library from "./library-excerpt.json";

/* The excerpt is copied from library.json without `really`, which AI doesn't know. */
const [xmas, dad, beach] = library.tapes;

/** "0:06:30" reads as "6:30". */
const time = (at: string) => at.replace(/^0:0?/, "");

type Tape = (typeof library.tapes)[number];
const moment = (id: string, tape: Tape): Suggestion => {
  const m = tape.moments![0];
  return { id, conf: m.confidence, title: m.title, where: `${tape.label}, at ${time(m.at)}, ${m.length_s} seconds` };
};

const sandcastle = moment("sandcastle", beach);
const dog = moment("dog", xmas);

/* AI's summary guesses what this day was. Getting that wrong could hurt, so
   the guess is left out: the card says what AI found, and asks. */
const memorial: Suggestion = {
  id: "dad",
  conf: dad.summary!.confidence,
  title: null,
  where: `${dad.label}, description`,
  evidence: "AI found guests, hugs, food and singing on this tape.",
};

type Example = { suggestion: Suggestion; review: Review };
export const STATES: { id: CardStatus; label: string; examples: Example[] }[] = [
  { id: "suggested", label: "Suggested by AI", examples: [{ suggestion: sandcastle, review: {} }] },
  {
    id: "low",
    label: "Low confidence",
    examples: [
      { suggestion: dog, review: {} },
      { suggestion: memorial, review: {} },
    ],
  },
  { id: "confirmed", label: "Confirmed by family", examples: [{ suggestion: sandcastle, review: { status: "confirmed", by: "Kate" } }] },
  {
    id: "changed",
    label: "Changed by family",
    examples: [{ suggestion: sandcastle, review: { status: "changed", by: "Kate", words: "The big sandcastle" } }],
  },
  { id: "hidden", label: "Hidden", examples: [{ suggestion: sandcastle, review: { status: "hidden", by: "Kate", before: {} } }] },
];
