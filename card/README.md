# Suggestion card

One card for one AI suggestion. React, TypeScript and Tailwind.

    npm install
    npm run dev      # open the card with all five states
    npm run check    # lint, tests, type check and build

It opens on the five states: suggested by AI, low confidence, confirmed by the
family, changed by the family, and hidden.

- `src/SuggestionCard.tsx` is the component. AI's suggestion goes in and is never
  changed. What the family does is a separate `review` on top of it.
- `src/library-excerpt.json` is copied from library.json. `src/examples.ts` turns it
  into cards.
- To add a state, add its name to `CardStatus` and one entry to `VIEWS`. TypeScript
  points out anything missing.
- `src/tokens.css` holds the design values. `src/theme.css` gives them Tailwind names.
- `src/SuggestionCard.test.tsx` uses every button by keyboard, checks what is read
  aloud, and checks each state for accessibility errors.
- `build-site.sh` compiles the same card for the one-page site.

The only thing that animates is a button's color, and that stops when reduced motion
is on.
