# Ghost Notes

**Notes that decay into ghosts unless you actively revisit them.**

Most note apps encourage endless capture and zero curation. Ghost Notes does the opposite: every note has a *vitality* score that decays over time. If you don't open or edit a note, it fades from **Alive → Fading → Ghost → Archived**.

Revisit a note and it comes back to full strength. Resurrect a ghost and the app remembers how many times you've brought it back.

## Why this exists

- Knowledge that is never revisited is dead weight.
- Spaced-repetition tools are great for flashcards; terrible for free-form thinking.
- Most "second brains" become graveyards. Ghost Notes makes the graveyard visible.

## Features

- **Vitality engine** — exponential decay with a 7-day half-life
- **Status tiers** — Alive / Fading / Ghost / Archived
- **Touch to strengthen** — opening or editing a note resets vitality to 100
- **Resurrection counter** — tracks how many times a ghost was brought back
- **Local-first** — everything lives in `localStorage`. No accounts, no servers, no tracking
- **Filter & search** — by status, title, body, or tags
- **Beautiful dark UI** — designed for late-night thinking

## Quick start

```bash
npm install
npm run dev
```

Open http://localhost:5173

## Stack

- Vite + React 19 + TypeScript
- Tailwind CSS v4
- date-fns
- lucide-react

## License

MIT
