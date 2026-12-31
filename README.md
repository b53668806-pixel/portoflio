# BILOL — Digital Experience

Use Node 24 and npm. Run `npm ci` followed by `npm run dev` to serve the portfolio and its GitHub endpoint. Run `npm run build` to create dist. Import the directory as a Vite project in Vercel to serve the SPA and api/repos.js together.

## Data and previews

The server reads all public repository pages for b53668806-pixel. It reuses metadata from public/projects.json for unchanged repositories and caches successful results for one hour. The checked-in snapshot is available if GitHub is offline or throttled. Optional GITHUB_TOKEN belongs in the server environment only. Set it through Vercel or the shell, without a VITE_ prefix.

Run `npm run sync` with Google Chrome installed to update the snapshot and WebP captures. New repositories appear through the API independently of this step. They receive typographic covers until a public capture is available. Check previews before publishing changes. Featured order is in src/Sections.jsx.

## Contact

Set VITE_EMAIL to an email address and VITE_TELEGRAM to a full HTTPS profile URL before building. These override the default collaboration contacts in src/data.js.

## Verification

With the development server running on port 5173, run `npm run check`. It uses Chrome and Playwright for responsive screenshots, interactions, routes, language changes and fallback checks. Screenshots go to output/playwright.

