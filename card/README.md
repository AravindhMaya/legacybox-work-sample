# Suggestion card

One card for one AI suggestion. React, TypeScript and Tailwind.

    npm install
    npm run dev      # open the card with all five states
    npm run check    # lint, tests, type check and build

It opens on the five states: suggested by AI, low confidence, confirmed by the
family, changed by the family, and hidden.

- `src/SuggestionCard.tsx` is the component. AI's suggestion goes in and is never
  changed. What the family does is a separate `review` on top of it.
- The Coded card tab in the one-page site runs this same card.
- `src/library-excerpt.json` is copied from library.json. `src/examples.ts` turns it
  into cards. The pictures are samples, so the one for the dog has no dog in it.
- `personAs` shows who in the family acted by name (the default) or by picture.
- `data-text-size="large"` on any parent gives larger text and buttons, for Maureen.
- To add a state, add its name to `CardStatus` and one entry to `VIEWS`. TypeScript
  points out anything missing.
- `src/tokens.css` holds the design values. `src/theme.css` gives them Tailwind names.
- `src/SuggestionCard.test.tsx` uses the card by keyboard, checks what is read
  aloud, and checks each state for accessibility errors.
- `build-site.sh` compiles the same card for the one-page site. Paste its output over the
  compiled blocks in `index.html`.

The only thing that animates is a button's color, and that stops when reduced motion
is on.
