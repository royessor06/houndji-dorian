# Security Specification — HOUNDJI Ronel Dorian Portfolio & Data Lab

## 1. Data Invariants
1. Only verified administrators (`email_verified == true` and email in allowlist OR present in `/admins/{uid}`) may create, update, or delete portfolio content (`siteConfig`, `experiences`, `skills`, `certifications`, `projects`, `articles`, `datasets`, `media`, `activityLogs`).
2. Public visitors may read `siteConfig`, `experiences`, `skills`, `certifications`, and `media`.
3. Public visitors may read/list `projects` and `articles` ONLY when `resource.data.status == 'published'`.
4. Public visitors may read/list `datasets` ONLY when `resource.data.visibility == 'public'`.
5. Public visitors may create a `contactMessages` document ONLY when `status == 'new'`, `createdAt == request.time`, and all string fields respect strict maxLength bounds.
6. Public visitors and non-admin signed-in users CANNOT read, list, update, or delete `contactMessages`, `admins`, or `activityLogs`.
7. All document IDs (`get`, `create`, `update`, `delete`) must satisfy `isValidId(id)` (`^[a-zA-Z0-9_\-]+$`, length `<= 128`).
8. All `create` mutations enforce `hasAll` + `hasOnly` key allowlists; all `update` mutations validate via `isValid[Entity]()` AND `affectedKeys().hasOnly(...)` AND preserve immutable fields (`createdAt`, `authorUid` / `ownerUid`).

## 2. Dirty Dozen Adversarial Payloads
1. **Unverified Admin Email Spoof**: Signed-in token with `email == 'savyroyessor@gmail.com'` and `email_verified == false` attempting write to `/siteConfig/profile` -> `PERMISSION_DENIED`.
2. **Draft Project Leak**: Unauthenticated `get` or `list` on `/projects` without `status == 'published'` -> `PERMISSION_DENIED`.
3. **Draft Article Leak**: Unauthenticated `get` on `/articles/draft-1` where `status == 'draft'` -> `PERMISSION_DENIED`.
4. **Private Dataset Leak**: Non-admin `list` on `/datasets` including `visibility == 'private'` -> `PERMISSION_DENIED`.
5. **Contact PII Scraping**: Unauthenticated or non-admin signed-in `get`/`list` on `/contactMessages` -> `PERMISSION_DENIED`.
6. **Shadow Field Injection on Contact**: Public `create` on `/contactMessages/msg-1` including extra field `isAdminNote: true` -> `PERMISSION_DENIED`.
7. **Status Forgery on Contact**: Public `create` on `/contactMessages/msg-2` with `status: 'replied'` -> `PERMISSION_DENIED`.
8. **Fake Timestamp on Contact**: Public `create` on `/contactMessages/msg-3` with client-forged `createdAt` != `request.time` -> `PERMISSION_DENIED`.
9. **Resource Poisoning ID**: Writing to `/projects/` with a 200-char ID or invalid characters (`$../evil`) -> `PERMISSION_DENIED`.
10. **Oversized Content Payload**: Creating a project with a 5000-char `shortDescription` (limit 420) -> `PERMISSION_DENIED`.
11. **Self-Assigned Admin Escalation**: Non-admin signed-in user attempting `create` on `/admins/{ownUid}` -> `PERMISSION_DENIED`.
12. **Author UID Spoofing**: Admin creating a project with `authorUid` != `request.auth.uid` -> `PERMISSION_DENIED`.
