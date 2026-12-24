# Suggestion card

One card for one AI suggestion. React, TypeScript and Tailwind.

    npm install
    npm run dev      # open the card with all five states
    npm run build    # type check and build

- `src/SuggestionCard.tsx` is the component.
- To add a state, add its name to `CardStatus` and one entry to `VIEWS`. TypeScript points out anything missing.
- `src/tokens.css` holds the design values. `src/theme.css` gives them Tailwind names.
- `build-site.sh` compiles the same card for the one-page site.
