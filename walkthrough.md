# Security Summary

**Reviewed Files**: 14
**Issues Resolved**: 6

### Issues Resolved
| Area | File | Line | What Was Happening | Impact | Status | How It Was Fixed |
|---|---|---|---|---|---|---|
| Raw HTML Rendering | `src/components/QrCodeSection.tsx` | 177 | QR code SVG markup was injected into the DOM using `dangerouslySetInnerHTML`. | Medium | Fixed | Switched QR preview rendering to a PNG data URI inside a standard React `<img>` element and moved SVG generation strictly to the file download handler. |
| Permissive Image & YouTube URLs | `src/data/catalog.ts`, `firestore.rules` | 430, 102 | Image URLs and YouTube video IDs accepted arbitrary strings without verifying protocol schemes or strict 11-character video IDs. | High | Fixed | Added `sanitizeSafeImageUrl` and `isValidYouTubeId` validators across catalog helpers, Firebase read/write adapters, admin form validation, and deployed `firestore.rules` (`isValidSafeImage`, strict YouTube regex). |
| YouTube Iframe Sandboxing | `src/components/CodeLookupSection.tsx` | 300 | Embedded YouTube player lacked an iframe `sandbox` attribute and strict `referrerPolicy`. | Medium | Fixed | Restricted YouTube IDs via `isValidYouTubeId`, URI-encoded parameters, and added `sandbox="allow-scripts allow-same-origin allow-presentation allow-popups"` plus `referrerPolicy="strict-origin-when-cross-origin"`. |
| Document Code & Integer Integrity | `firestore.rules` | 120 | Firestore rules allowed document IDs to differ from the `code` field, allowed `code` changes on in-place updates, and accepted fractional prices. | Medium | Fixed | Enforced `incoming().code == itemId`, locked `code` as immutable on updates, and required integer prices between `100` and `100,000,000`. |
| Admin Session Persistence | `src/firebase.ts` | 29 | Admin Google authentication defaulted to persistent local storage across browser restarts. | Low | Fixed | Configured `browserSessionPersistence` so admin sign-in automatically expires when the browser tab or window closes. |
| Browser Policy & Form Bounds | `index.html`, `src/components/CartDrawer.tsx` | 16, 40 | Missing Content Security Policy restrictions for plugins/frames, and checkout fields lacked length bounds and phone validation. | Medium | Fixed | Added CSP (`object-src 'none'`, `base-uri 'self'`, `form-action 'self'`, allowlisted `frame-src`) and strict input bounds, phone format validation, and `crypto.getRandomValues` order IDs. |

### Safeguards Verified
| Area | File | How It's Protected |
|---|---|---|
| Server-Side Access Control | `firestore.rules` | Default-deny catch-all rule blocks every non-catalog path; all writes require verified Google sign-in matching the single owner email (`email_verified == true`), strict field allowlists, and server timestamps (`request.time`). |
| Admin UI & Handler Gating | `src/components/AdminPanelModal.tsx`, `src/App.tsx` | Admin controls remain hidden/locked to unauthenticated or non-owner accounts, and every mutation re-verifies `auth.currentUser` directly before calling Firestore. |
| Query Parameter & Error Safety | `src/App.tsx`, `src/components/ErrorBoundary.tsx` | URL `?code=` lookups strip non-alphanumeric characters via `sanitizeProductCode`, and unexpected errors fall back cleanly without exposing stack details. |
| Transitive Dependency Check | `package.json`, `bun.lock` | `bun audit` found only two advisories inside `@grpc/grpc-js` (a Node-only server transport inside `@firebase/firestore` that is unused in the browser bundle). |

## PoC Verification

### 1. Unsafe Image URI & SVG Script Injection
#### Summary
| Field | Value |
|---|---|
| Issue Type | Unsafe URL Scheme / Active Content URI |
| Impact | High |
| Affected File | `firestore.rules:54`, `src/data/catalog.ts:425` |
| Test Scenario | `data:image/svg+xml;base64,PHN2ZyBvbmxvYWQ9ImFsZXJ0KDEpIj48L3N2Zz4=` or `javascript:alert(1)` supplied as product `image` |

#### How It Was Fixed
Client sanitizers and Firestore Security Rules now allow only empty strings, traversal-free local `/` asset paths, `https://` URLs without quotes or whitespace, and raster `jpeg`/`jpg`/`png`/`webp` base64 data URIs.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Payload enters `AdminPanelModal.tsx` (`buildItemFromForm`) or directly hits Firestore `catalogItems/{itemId}` | Input reaches validation |
| 2 | `sanitizeSafeImageUrl(rawImage)` rejects non-HTTPS / SVG-data schemes (`src/data/catalog.ts:425`); `isValidSafeImage(incoming().image)` in `firestore.rules:54` fails regex match | Blocked at both client and server |
| 3 | Write rejected with validation error / `PERMISSION_DENIED`; on render, `sanitizeSafeImageUrl` returns `''` | **Handled Safely** |

#### Conclusion
**Fix Verified** - Neither unsafe script URLs nor SVG data URIs can be saved to Firestore or rendered in `<img>` elements.

### 2. YouTube Embed Parameter & Path Injection
#### Summary
| Field | Value |
|---|---|
| Issue Type | Unvalidated Embed Identifier |
| Impact | Medium |
| Affected File | `src/data/catalog.ts:471`, `src/components/CodeLookupSection.tsx:300`, `firestore.rules:90` |
| Test Scenario | `../../playlist?list=evil` or arbitrary non-ID text entered as `youtubeInput` |

#### How It Was Fixed
`extractYouTubeId` and `isValidYouTubeId` enforce strict `https://` YouTube host matching and an exact 11-character alphanumeric/`_`/`-` ID pattern, mirrored by `firestore.rules`.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Malformed string enters `extractYouTubeId` (`src/data/catalog.ts:471`) or directly in a Firestore write | Fails URL host / 11-char ID check |
| 2 | Returns `''` on client and fails `melody.youtubeId.matches('^[a-zA-Z0-9_\\-]{11}$')` (`firestore.rules:90`) | Blocked before save and embed |
| 3 | Embed renderer checks `isValidYouTubeId` (`src/components/CodeLookupSection.tsx:271`) and applies `sandbox` on `<iframe>` | **Handled Safely** |

#### Conclusion
**Fix Verified** - Arbitrary paths or parameters cannot break out of the YouTube video ID slot.

### 3. Direct DOM HTML Injection in QR Preview
#### Summary
| Field | Value |
|---|---|
| Issue Type | Raw HTML DOM Sink |
| Impact | Medium |
| Affected File | `src/components/QrCodeSection.tsx:177` |
| Test Scenario | QR code rendering for URLs derived from `window.location.origin` and product `code` |

#### How It Was Fixed
Removed `dangerouslySetInnerHTML` and switched QR preview rendering to a PNG data URI passed to a normal React `<img src={qrDataUrl} />`.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | `targetUrl` is encoded via `QRCode.toDataURL` (`src/components/QrCodeSection.tsx:29`) | Produces raster PNG data URI |
| 2 | React renders `<img src={qrDataUrl} />` (`src/components/QrCodeSection.tsx:184`) | No HTML or inline SVG parsed into DOM |
| 3 | Result | **Handled Safely** |

#### Conclusion
**Fix Verified** - No raw HTML or SVG markup is injected into the DOM.

### 4. Unauthorized Admin Write & Document ID / Code Spoofing
#### Summary
| Field | Value |
|---|---|
| Issue Type | Broken Access Control & Data Integrity Bypass |
| Impact | High |
| Affected File | `firestore.rules:120`, `src/App.tsx:174` |
| Test Scenario | Unauthenticated or non-owner user sends a direct Firestore write to `/catalogItems/NKH-101`, or attempts to mismatch `code` and `itemId` |

#### How It Was Fixed
Every Firestore catalog mutation enforces `isAdmin()` (verified Google sign-in matching the owner email), `updatedBy == request.auth.uid`, and `incoming().code == itemId` (immutable on updates).

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Direct Firestore SDK write bypasses React UI and hits `/catalogItems/NKH-101` | Server evaluates `firestore.rules` |
| 2 | `isAdmin()` checks `request.auth != null && email_verified == true && email == 'palyanveronika59@gmail.com'` (`firestore.rules:27`) | Fails for all other callers |
| 3 | Request rejected by Firestore | **Handled Safely** |

#### Conclusion
**Fix Verified** - Bypassing the client UI cannot bypass server-side owner authorization or schema invariants.
