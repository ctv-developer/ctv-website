---
name: ctv-frontend-image-reliability
description: Diagnose and fix uploaded-image 404s in the CTV Next.js frontend, including upload response handling, API and media origins, URL normalization, editor-embedded images, rendering fallbacks, environment configuration, and end-to-end verification. Use for use-cloudinary-upload, ImageUpload, Editor, admin image forms, or broken uploaded images; do not use for unrelated static assets.
---

# CTV Frontend Image Reliability

Ensure every uploaded image is stored as a canonical media identifier and still renders after saving, reloading, and deployment.

Read [references/frontend-image-contract.md](references/frontend-image-contract.md) before changing upload or rendering behavior. It maps the shared hook, consumers, current environment assumptions, and backend contract.

## Diagnose before changing code

1. Reproduce in the affected admin screen. Record the upload request URL, status, response JSON, stored form value, saved API payload, value returned after reload, and the failing image request URL.
2. Classify the failure as upload failure, malformed or stale URL, wrong API/media origin, proxy route gap, backend persistence, mixed content, CSP/CORS, or rendering-only behavior.
3. Open the returned secure_url directly. A UI fallback can improve presentation but must not be reported as a fix for a backend 404.
4. Preserve unrelated user changes and focus diffs on the shared upload/resolution layer plus affected callers.

## Frontend invariants

- Treat NEXT_PUBLIC_API_URL as an API base; in this project it normally ends in /api. The backend media route is /uploads/** and must not be joined to an /api base.
- Centralize media URL resolution. Accept absolute http/https URLs unchanged; resolve /uploads/... against one configured public media origin; preserve local public assets such as /logo-17.png as site-origin assets. Do not scatter string concatenation across pages.
- Give the media origin an explicit environment contract, such as NEXT_PUBLIC_MEDIA_URL, if the backend returns relative media paths. Validate and normalize trailing slashes once.
- The shared upload function must check res.ok, validate the JSON shape, reject a missing or unusable secure_url, and return only the canonical value that will be persisted.
- Do not automatically repeat a successful-looking multipart POST merely because the subsequent read is 404; retries can create orphaned duplicates. Verify the returned URL and surface a useful error while the backend/proxy issue is corrected.
- Keep client compression separate from durability. WebP conversion and a smaller file do not prevent a 404.
- Rename Cloudinary-specific symbols and messages when changing this shared hook if the active transport remains the CTV backend. Do not switch providers merely to match the old name without user authorization.
- Use one resolver for thumbnails, partner logos, location images, About images, service banners, and editor images. Rich-text HTML needs an explicit normalization or migration path; changing React image components alone will not rewrite stored img src attributes.
- Add onError UI only as a visible fallback and telemetry point. Avoid silently replacing every broken image in a way that hides invalid database values.
- Next.js images.unoptimized and remotePatterns affect optimization/allowlisting, not whether the source server returns 404. Most current screens use plain img elements.

## Implementation and verification

- Prefer a small pure resolveMediaUrl function with unit cases for canonical absolute URLs, /uploads paths, site-local public assets, blank values, whitespace, encoded filenames, and legacy domains.
- Test the upload hook with mocked 2xx, 4xx/5xx, invalid JSON, missing secure_url, network failure, and concurrent upload state. Keep multipart Content-Type browser-generated.
- Exercise representative consumers: a direct field such as thumbnail, one reusable ImageUpload consumer, and a rich-text Editor image.
- Run an end-to-end check: upload, preview, save, reload the record, load the public page, and repeat after backend restart when persistence is in scope.
- Coordinate a contract change with the backend skill. If old database values use temporary tunnel or local domains, document compatibility or migration rather than adding an unbounded list of string replacements.
- Report the failing request observed, the canonical URL rule, the environment variables required, legacy data left unresolved, and the verification actually performed.
