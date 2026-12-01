# Frontend image contract

## Current implementation

| Concern | Current code | Consequence |
| --- | --- | --- |
| Shared upload | hooks/use-cloudinary-upload.ts | Despite its name and Cloudinary environment variables, it uploads to the CTV backend. |
| Endpoint | fetch(${NEXT_PUBLIC_API_URL}/public/upload) | NEXT_PUBLIC_API_URL already includes /api in the current environment. |
| Request | Browser FormData field file; no manual Content-Type | This is correct and must be preserved. |
| Client processing | browser-image-compression converts images to WebP, about 300 KB and 1600 px maximum | Compression reduces payload size but does not solve URL or storage durability. |
| Stored value | The hook returns data.secure_url; forms persist it unchanged | A bad backend host or temporary tunnel becomes durable database data. |
| Rendering | Mostly plain img elements; a few next/image components | Next image optimization settings are not the main 404 control. |
| Proxy | next.config.ts rewrites /api/:path* to a hard-coded tunnel | This does not proxy /uploads/** and can become stale independently of NEXT_PUBLIC_API_URL. |
| Image config | images.unoptimized is true | It avoids optimizer issues but cannot repair a missing origin object. |
| Environment | .env.local defines API and legacy Cloudinary variables | Keep secrets out of skill output; clarify which variables are actually used. |

## Shared upload consumers

- components/common/ImageUpload.tsx
- components/Editor.tsx for rich-text img src
- admin About page: banner, main image, organization chart, board member
- admin Home Config
- admin Locations
- admin Partners
- admin Posts
- admin Services Config

Image data also renders on public home, About, location, service, news/post, navbar, and card components. Search for img src, next/image, thumbnail, image, img, logoUrl, banner, mainImg, and orgChartImg before changing the contract.

## Backend contract to respect

- Upload endpoint: POST /api/public/upload.
- Response today: {"secure_url": "<absolute request-derived origin>/uploads/<uuid>.webp"}.
- Static media route: /uploads/**, outside /api.
- Upload storage today: backend-local user.dir/ctvuploads.

The frontend cannot make an ephemeral or missing backend file durable. Escalate a URL that is 404 when opened directly to the backend/deployment path.

## URL classes

Handle these classes deliberately:

| Value class | Expected treatment |
| --- | --- |
| https://stable-media.example/uploads/id.webp | Use unchanged after URL validation. |
| /uploads/id.webp | Resolve against configured media origin, not the API base ending in /api. |
| /logo-17.png or /ctvimg/... | Keep on the frontend site origin. |
| data: or blob: | Preview-only unless the product explicitly supports persisted data URLs; never persist blob URLs. |
| http://localhost..., temporary tunnel, or retired host | Legacy data requiring compatibility or migration, not a permanent resolver rule. |
| blank or whitespace | Return no source and show the intentional empty/fallback state. |

Do not rewrite arbitrary third-party https URLs to the backend media origin. User-entered external image URLs are supported by several admin forms.

## Failure classification

| Symptom | Inspect first |
| --- | --- |
| Upload POST itself is 404 | API base, duplicated/missing /api, stale rewrite, and backend route. |
| Upload is 200; returned image is immediately 404 | Open secure_url directly, then inspect backend static mapping and reverse-proxy /uploads route. |
| Preview works, reload fails | Persisted value differs from preview, or blob/data URL was stored. |
| Works until backend restart | Backend persistence volume or object storage. |
| Fails only on production HTTPS | Absolute http URL, proxy public host, mixed content, or CSP. |
| Fails intermittently | Multiple backend instances with local files. |
| Only old content fails | Stored temporary domain, changed media origin, or deleted backend files. |
| next/image reports a host/config error | Next image allowlisting/optimization; distinguish this from an HTTP 404. |

## Verification matrix

At minimum test:

1. Upload through the production-shaped API base and inspect the exact secure_url.
2. Render the new image immediately in the admin form.
3. Save and reload the entity from the backend.
4. Render on the corresponding public page.
5. Insert and reload one rich-text editor image.
6. Verify behavior for an external https image and a frontend public asset.
7. Verify a controlled broken URL shows a visible fallback without changing the saved value.
8. When backend persistence is part of the fix, repeat after backend restart or redeploy.
