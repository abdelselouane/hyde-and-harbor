# Sanity setup (when ready)

1. `npm create sanity@latest` in a separate `studio/` folder (or embed later).
2. Copy the schemas from this folder into the studio's schema types.
3. `npm install next-sanity` in the site, add project id + dataset to `.env.local`.
4. Migrate the records from `/content/*.js` (shapes match the schemas 1:1).
5. Replace the function bodies in `lib/content.js` with GROQ fetches. Done —
   no page component changes are needed.
