# AMC Practice Tests

A client-side web app for taking AMC 8, 10, and 12 practice tests. Built with Preact, TypeScript, and Vite.

## Features

- Timed test-taking with question navigation
- LaTeX math rendering via KaTeX
- AMC-accurate scoring (AMC 8: +1/0, AMC 10/12: +6/0/−1.5)
- Progress auto-saved to localStorage (survives refresh)
- Results review with per-question breakdown
- Past results history on the home screen
- Mobile responsive

## Getting Started

```sh
npm install
npm run dev
```

Then open http://localhost:5173.

## Adding Tests

Test data lives in `public/tests/` as JSON files. See `tests/schema.json` for the full schema.

1. Create a JSON file in `public/tests/` (e.g. `amc10-2025a.json`):

```json
{
  "id": "amc10-2025a",
  "title": "2025 AMC 10A",
  "type": "amc10",
  "year": 2025,
  "variant": "A",
  "timeLimit": 75,
  "problems": [
    {
      "number": 1,
      "statement": "What is $\\frac{1}{2} + \\frac{1}{3}$?",
      "choices": ["$\\frac{1}{6}$", "$\\frac{2}{5}$", "$\\frac{5}{6}$", "$1$", "$\\frac{7}{6}$"],
      "answer": "C",
      "image": null
    }
  ]
}
```

2. Add an entry to `public/tests/index.json`:

```json
{ "id": "amc10-2025a", "title": "2025 AMC 10A", "type": "amc10", "file": "amc10-2025a.json" }
```

### Notes

- `type` must be `"amc8"`, `"amc10"`, or `"amc12"`
- `timeLimit` is in minutes (40 for AMC 8, 75 for AMC 10/12)
- LaTeX uses `$...$` for inline and `$$...$$` for display math
- Backslashes must be double-escaped in JSON (`\\frac`, `\\times`, etc.)
- `choices` must have exactly 5 entries (A–E)
- `image` is an optional path relative to `public/tests/` (e.g. `"images/fig1.png"`)

## Build

```sh
npm run build
```

Output goes to `dist/`. Serve with any static file server.
