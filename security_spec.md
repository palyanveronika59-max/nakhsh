# NAKHSH Firestore Security Specification

## 1. Data Invariants
1. **Owner-Only Mutations**: Only the verified owner account (`palyanveronika59@gmail.com` with `request.auth.token.email_verified == true`) may create, update, or delete documents in `/catalogItems/{itemId}`.
2. **Public Storefront Reads**: `/catalogItems/{itemId}` contains strictly non-PII product, ornament, and music metadata and is publicly readable (`get`, `list`) so visitors can browse the storefront and look up garment codes.
3. **Path ID, Code & Schema Strictness**: Every document ID must match `^[a-zA-Z0-9_-]+$` (max 128 chars), `incoming().code` must equal `itemId` and remain immutable on updates, `image` only accepts empty string, safe `/` asset paths without `..`, `https://` URLs, or `data:image/(jpeg|jpg|png|webp);base64,...`, `melody.youtubeId` must match `^[a-zA-Z0-9_-]{11}$`, `price` must be an integer `100..100000000`, `updatedBy` must equal `request.auth.uid`, `createdAt` is immutable (`== request.time` on create), and `updatedAt == request.time` on create and update.
4. **Default Deny**: Any collection path other than `/catalogItems/{itemId}` is denied by default (`match /{document=**} { allow read, write: if false; }`).

## 2. Adversarial "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. **Unauthenticated Create**: Anonymous/unauthenticated caller creates `/catalogItems/NKH-999` -> DENIED (`!isAdmin()`).
2. **Non-Owner Signed-In Create**: Verified Google user `attacker@gmail.com` attempts to create `/catalogItems/NKH-999` -> DENIED (`!isAdmin()`).
3. **Unverified Admin Email Spoof**: Caller with `email: "palyanveronika59@gmail.com"` and `email_verified: false` attempts write -> DENIED (`email_verified == true` check fails).
4. **Non-Owner Update**: Authenticated non-owner attempts to alter `price` on `/catalogItems/NKH-101` -> DENIED.
5. **Non-Owner Delete**: Authenticated non-owner attempts to delete `/catalogItems/NKH-101` -> DENIED.
6. **Shadow Ghost Field Injection**: Owner sends an extra `isFeaturedAdminHack: true` field on create/update -> DENIED (`keys().hasOnly(...)` & `affectedKeys().hasOnly(...)`).
7. **Identity Spoofing & Code Mismatch**: Owner sets `updatedBy: "other-uid"` or writes `code: "NKH-999"` under `/catalogItems/NKH-101` -> DENIED.
8. **Invalid Document ID Poisoning**: Write to `/catalogItems/bad$id..slash` or >128 char ID -> DENIED (`isValidId()`).
9. **Unsafe Image / Script URI Injection**: `image` set to `javascript:alert(1)`, `data:image/svg+xml;base64,...`, or `http://...` -> DENIED (`isValidSafeImage()`).
10. **Immutable `createdAt` / `code` / Timestamp Tampering**: Client-forged `createdAt` or `updatedAt`, or modifying `createdAt`/`code` on update -> DENIED.
11. **Value/Type Poisoning**: Negative/fractional `price`, invalid `youtubeId` (not 11 chars), or invalid `category` / `motifId` enum -> DENIED.
12. **Array/String Size Exhaustion**: Empty `sizes: []`, >12 `sizes`, or oversized `description` (>1500 chars) -> DENIED.
