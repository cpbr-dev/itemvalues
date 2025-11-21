Pearl Value Viewer

This is a tiny React + Vite app that reads `itemsmin.json` (in the project root) and groups items by value ranges matching the pearl tiers you provided.

How to run

1. npm install
2. npm run dev

Open the URL printed by Vite (usually http://localhost:5173)

Notes and assumptions
- The app expects `itemsmin.json` to be an object mapping ids to item objects. Each item should have a numeric field such as `value`, `price`, `sell`, or `buy` which represents its numeric value.
- Items with no numeric value are ignored.
- Radiant pearl has no upper bound.
