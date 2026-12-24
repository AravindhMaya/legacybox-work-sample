import type { CardStatus, Review, Suggestion } from "./SuggestionCard";

/* From library.json: tape 3 and tape 2. */
export const EXAMPLES: Record<"beach" | "dad", Suggestion> = {
  beach: { id: "beach", conf: 0.89, title: "Building the sandcastle", where: "BEACH, at 6:30, 40 seconds" },
  dad: {
    id: "dad",
    conf: 0.58,
    title: null,
    where: "DAD - MARCH, description",
    evidence: "AI found guests, hugs, food and singing on this tape.",
  },
};

export const STATES: { id: CardStatus; label: string; example: keyof typeof EXAMPLES; review: Review }[] = [
  { id: "suggested", label: "Suggested by AI", example: "beach", review: {} },
  { id: "low", label: "Low confidence", example: "dad", review: {} },
  { id: "confirmed", label: "Confirmed by family", example: "beach", review: { status: "confirmed", by: "Kate" } },
  { id: "changed", label: "Changed by family", example: "beach", review: { status: "changed", by: "Kate", words: "The big sandcastle" } },
  { id: "hidden", label: "Hidden", example: "beach", review: { status: "hidden", by: "Kate", before: {} } },
];
