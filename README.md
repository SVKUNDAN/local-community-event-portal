# Local Community Event Portal

A static HTML5, CSS3, JavaScript, and Bootstrap 5 project built from the provided Module 1 PDFs.

## Run

Use a local server so `fetch("mock-events.json")` works correctly:

```bash
cd /Users/apple/Documents/Project007/local-community-event-portal
python3 -m http.server 8000
```

Then open `http://localhost:8000`.

## Requirement Coverage

- HTML5: semantic document structure, navigation anchors, welcome banner, image gallery table, registration form, feedback events, video element, local/session storage, geolocation, and DevTools-friendly console logs.
- CSS3: inline/internal/external styling examples, selectors, comments, colors, gradient section accents, typography, link/list/table styling, box model spacing, multi-column bulletin, and responsive media queries below `768px`.
- JavaScript: external `main.js`, constants and mutable state, classes/prototypes, arrays, CRUD-style event handling, filtering callbacks, closures, DOM rendering, form validation, async `fetch`, promises, `async/await`, mock POST simulation, local storage, session storage, geolocation error handling, and jQuery click/fade usage.
- Bootstrap 5: CDN setup, responsive grid, sidebar/content columns, flex utilities, typography utilities, form controls, contextual buttons, navbar, cards, spacing, contextual backgrounds, display utilities, borders/shadows, modal, accordion, Bootstrap Icons, and bundled JS plugins.
- Bootstrap structure and Sass: see `docs/bootstrap-structure.md`, `scss/_variables.scss`, `scss/custom.scss`, and `package.json` for the npm/Sass exercise path.

## Notes

- Bootstrap, Bootstrap Icons, Google Fonts, jQuery, and the sample video are loaded from public CDNs.
- The core page still has readable fallback content if CDN assets are unavailable, but Bootstrap components and jQuery effects need network access.
- `npm install` is only needed if you want to run the optional Sass build path; the submitted static page runs without it.
