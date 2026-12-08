# Security Specification & Payload-First TDD (`security_spec.md`)

## 1. Data Invariants
1. **Public Order Status (`/orders/{orderId}`)**:
   - Contains only non-sensitive production tracking fields: `no` (int 1..500), `status` (`diperiksa | produksi | selesai | kirim | diterima`), `diperbarui` (ISO string <= 40 chars), `updatedAt` (server `request.time`).
   - Public visitors (including unauthenticated / incognito browsers) can read (`get`, `list`), while only verified Admin (`isAdmin()`) can create, update, or delete.
   - `no` is immutable after creation (`incoming().no == existing().no`).
2. **Admin Payment & Transfer (`/order_admin/{orderId}`)**:
   - Split Collection isolation: payment status (`pembayaran`), transfer channel (`transfer`), and transfer notes (`catatanTransfer`) are strictly isolated from `/orders`.
   - Only `isAdmin()` (authenticated with verified email `ikhwanster@gmail.com` or `/admins/{uid}`) may `get`, `list`, `create`, `update`, or `delete`.
3. **App Config (`/app_config/public` & `/app_config/finance`)**:
   - `/app_config/public` stores `videoUrl` (<= 500 chars) and `updatedAt == request.time`; publicly readable (`get`), admin-writable.
   - `/app_config/finance` stores `dpEntries` (array, 1..10 items) and `updatedAt == request.time`; strictly admin-only read/write.
4. **Admin Allowlist (`/admins/{adminUid}`)**:
   - Read-only for the matching signed-in UID; client writes are completely forbidden.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unauthenticated Write to `/orders/o1`**: `{ "no": 1, "status": "produksi", "diperbarui": "2026-12-08T00:00:00.000Z" }` -> `PERMISSION_DENIED`.
2. **Unverified Email Admin Spoof**: `auth.token = { email: "ikhwanster@gmail.com", email_verified: false }` writing `/orders/o1` -> `PERMISSION_DENIED`.
3. **Non-Admin Authenticated User Write**: `auth.token = { email: "other@gmail.com", email_verified: true }` writing `/orders/o1` -> `PERMISSION_DENIED`.
4. **Public/Unauthenticated Read of `/order_admin/o1`**: `get(/order_admin/o1)` with `auth == null` -> `PERMISSION_DENIED`.
5. **Public/Unauthenticated Read of `/app_config/finance`**: `get(/app_config/finance)` with `auth == null` -> `PERMISSION_DENIED`.
6. **Shadow Field Injection on `/orders/o1`**: `{ "no": 1, "status": "produksi", "diperbarui": "2026-12-08T00:00:00Z", "isAdmin": true }` -> `PERMISSION_DENIED`.
7. **Invalid Enum Value on `/orders/o1`**: `{ "no": 1, "status": "gratis", "diperbarui": "2026-12-08T00:00:00Z" }` -> `PERMISSION_DENIED`.
8. **Mutating Immutable `no` on `/orders/o1` Update**: changing `no` from `1` to `99` -> `PERMISSION_DENIED`.
9. **Client-Forged Timestamp (`updatedAt != request.time`)**: supplying a past `Timestamp` instead of `serverTimestamp()` -> `PERMISSION_DENIED`.
10. **Oversized `orderId` Path Variable (> 128 chars or invalid chars)**: `/orders/bad$id` -> `PERMISSION_DENIED`.
11. **Oversized `catatanTransfer` (> 300 chars) on `/order_admin/o1`**: 500-char string -> `PERMISSION_DENIED`.
12. **Unbounded `dpEntries` Array (> 10 items) on `/app_config/finance`**: 15-element array -> `PERMISSION_DENIED`.
