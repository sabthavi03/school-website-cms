# Firestore Security Specification — Kondavil Hindu College CMS

## 1. Data Invariants
1. Public website visitors (unauthenticated) may read (`get`, `list`) published school content collections (`siteSettings`, `pageBanners`, `slides`, `notices`, `albums`, `albumPhotos`, `staff`, `deputyPrincipals`, `pastPrincipals`, `historyMilestones`, `prefects`, `clubs`, `parliament`, `sports`).
2. Public visitors and unauthorized users MUST NEVER read, list, create, update, or delete `authorizedTeachers` (PII isolation of staff email addresses) or `mediaAssets` (internal CMS media catalog containing `uploadedByUid`).
3. Only authenticated users with a verified email (`request.auth.token.email_verified == true`) whose email is the bootstrapped school admin (`admin@example.com`) or exists in `/authorizedTeachers/{lowerEmail}` may write (`create`, `update`, `delete`) website content and `mediaAssets`.
4. Only the verified bootstrapped owner/admin (`admin@example.com`) or an authorized teacher may manage `authorizedTeachers`, except `createdAt` must be immutable and match `request.time` on creation, and `admin@example.com` cannot be locked out.
5. Every `albumPhotos` creation must reference an existing `albums/{albumId}` parent document via `existsAfter()`.
6. Every document ID must match `isValidId()` (`^[a-zA-Z0-9_\\-]+$`, `<= 128` chars) — except `authorizedTeachers` whose ID is a validated lowercase email (`<= 200` chars).
7. Every string field is bounded by `.size()` checks (including `MediaAssetMeta` dimensions, bytes, `publicId`, `assetId`, and `secureUrl`), and every array (`paragraphs`, `stats`, `members`, `historyIntro`, `collegeAnthem`) is strictly bounded in size and type-checked on its first item.
8. Every write (`create` and `update`) enforces strict allowed/required key allowlists (`hasAll` + `hasOnly` on create; `addedKeys().hasOnly(...)` & `changedKeys().hasOnly(...)` + full entity validation on update) and immutable `createdAt`/`uploadedByUid` fields on `mediaAssets`.

## 2. Adversarial Test Payloads ("Dirty Dozen")
1. **Unauthenticated Notice Create**: Unauthenticated user attempts `create` on `/notices/notice-x` -> `PERMISSION_DENIED`.
2. **Unauthorized Authenticated User**: Signed-in verified user `outsider@gmail.com` (not in `authorizedTeachers`) attempts `create` or `delete` on `/slides/s1` or `/mediaAssets/m1` -> `PERMISSION_DENIED`.
3. **Unverified Email Spoof**: Signed-in user claiming admin email with `email_verified: false` attempts `update` on `/siteSettings/main` -> `PERMISSION_DENIED`.
4. **PII / Internal Registry Leak Attempt**: Unauthenticated or non-authorized signed-in user attempts `get` or `list` on `/authorizedTeachers` or `/mediaAssets` -> `PERMISSION_DENIED`.
5. **Shadow / Ghost Field Injection**: Authorized teacher sends `isSuperAdmin: true` in `/notices/n1` or `/mediaAssets/m1` create or update -> `PERMISSION_DENIED` (`hasOnly` / `addedKeys().hasOnly`).
6. **ID Poisoning**: Authorized teacher attempts `create` at `/notices/` or `/mediaAssets/` with 200-char ID or invalid characters `bad/id$1` -> `PERMISSION_DENIED` (`isValidId`).
7. **Orphan Album Photo**: Authorized teacher attempts `create` on `/albumPhotos/p1` with nonexistent `albumId: "missing-album"` -> `PERMISSION_DENIED` (`existsAfter()` parent gate).
8. **Type Poisoning**: Authorized teacher sends `order: "first"` (string instead of number) on `/staff/t1` -> `PERMISSION_DENIED`.
9. **Oversized Payload / Denial of Wallet**: Authorized teacher sends a 20,000-char notice title on `/notices/n2` -> `PERMISSION_DENIED` (`size() <= 300`).
10. **Array Flood**: Authorized teacher sends 50 paragraphs on `/notices/n3` -> `PERMISSION_DENIED` (`paragraphs.size() <= 20`).
11. **Temporal & Uploader Forgery**: Authorized teacher attempts `create` on `/mediaAssets/m1` with spoofed `uploadedByUid != request.auth.uid` or backdated `createdAt != request.time` -> `PERMISSION_DENIED`.
12. **Immutable Ownership / Timestamp Mutation**: Authorized teacher attempts to change `createdAt` or `uploadedByUid` during `/mediaAssets/m1` update -> `PERMISSION_DENIED`.
