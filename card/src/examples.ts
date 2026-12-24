import type { CardStatus, Review, Suggestion } from "./SuggestionCard";
import library from "./library-excerpt.json";
import { PICTURES } from "./pictures";
import { KATE } from "./avatars";

/* The excerpt is copied from library.json without `really`, which AI doesn't know. */
const [xmas, dad, beach] = library.tapes;

/** "0:06:30" reads as "6:30". */
const time = (at: string) => at.replace(/^0:0?/, "");

const fromTape = (tape: (typeof library.tapes)[number], picture: Suggestion["picture"]): Suggestion => {
  const [m] = tape.moments;
  return { id: `tape-${tape.tape}`, conf: m.confidence, title: m.title, tape: tape.label, at: time(m.at), seconds: m.length_s, picture };
};

const sandcastle = fromTape(beach, { src: PICTURES.beach, focus: "50% 25%" });
const dog = fromTape(xmas, { src: PICTURES.xmas, focus: "62% 62%" });

/* AI isn't sure what Dad's tape is, so nothing on it gets AI's name. */
const onDadsTape = { ...fromTape(dad, { src: PICTURES.dad, focus: "62% 62%" }), title: null };

type Example = { suggestion: Suggestion; review: Review };
export const STATES: { id: CardStatus; label: string; examples: Example[] }[] = [
  { id: "suggested", label: "Suggested by AI", examples: [{ suggestion: sandcastle, review: {} }] },
  {
    id: "low",
    label: "Low confidence",
    examples: [
      { suggestion: dog, review: {} },
      { suggestion: onDadsTape, review: {} },
    ],
  },
  { id: "confirmed", label: "Confirmed by family", examples: [{ suggestion: sandcastle, review: { status: "confirmed", by: KATE } }] },
  {
    id: "changed",
    label: "Changed by family",
    examples: [{ suggestion: sandcastle, review: { status: "changed", by: KATE, words: "The big sandcastle" } }],
  },
  { id: "hidden", label: "Hidden", examples: [{ suggestion: sandcastle, review: { status: "hidden", by: KATE, before: {} } }] },
];
