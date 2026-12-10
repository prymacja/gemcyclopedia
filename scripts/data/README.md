# Search index inputs

Run `python scripts/build-content-index.py` from the repository root to rebuild `assets/content-index.js` from the current English, Polish, and Latin article HTML. Run it after page-generation scripts so the language routes, search text, outgoing links, and backlinks stay in sync with the rendered pages.

- `search-aliases.json` keeps deliberately maintained historical/search aliases. The builder retains a curated alias only when it agrees with the article names and localized titles visible on the site; ambiguous terms are left to ordinary text search.
- `legacy-page-routes.json` maps 12 old space-to-underscore gem routes to their canonical pages for redirect and Latin-page generation checks. Those compatibility routes are not duplicated in the searchable language map.

Titles, descriptions, article text, counts, feature images, locale routes, outgoing links, and their reverse backlinks are generated from the actual pages; edit the article HTML for those fields.
