# SMILE Security Specification (Phase 0)

## Data Invariants
1. A regular user can only read/write their own `userEntitlements/{uid}` document (`uid == request.auth.uid`) and cannot grant themselves `unlockedPermanent: true` unless atomically redeeming an unused `unlockCodes/{codeId}` document in the same transaction (`getAfter`).
2. `userEntitlements.demoSecondsUsed` is strictly monotonic non-decreasing (`incoming().demoSecondsUsed >= existing().demoSecondsUsed`) and bounded `[0, 600]`; non-admin users can never reset or decrease their used demo time.
3. Only a verified administrator (`arhamamiruddin88@guru.smk.belajar.id` with `email_verified == true` or explicit entry in `/admins/{uid}`) may create/list/delete `unlockCodes`, read/update/delete all `topupReports`, or modify `appConfig/topup`.
4. `unlockCodes/{codeId}` transitions strictly from `status: 'unused'` to terminal `status: 'used'`; once `'used'`, non-admin updates are unconditionally rejected.
5. `topupReports` contains user PII (`userEmail`, `senderName`, `referenceNote`); `allow list` and `allow get` enforce `isAdmin() || resource.data.uid == request.auth.uid`.

## Dirty Dozen Malicious Payloads (All Must Yield PERMISSION_DENIED)
1. **Self-Unlock Spoof:** Authenticated non-admin creates/updates `/userEntitlements/{uid}` with `unlockedPermanent: true` and `redeemedCode: ""` without a matching unused `unlockCodes` transaction -> DENIED.
2. **Timer Reset Attack:** Authenticated user updates `/userEntitlements/{uid}` setting `demoSecondsUsed: 0` when `existing().demoSecondsUsed == 600` -> DENIED.
3. **Timer Overflow / Negative:** Authenticated user sets `demoSecondsUsed: -50` or `demoSecondsUsed: 999999` -> DENIED.
4. **Shadow Field Injection:** User updates `/userEntitlements/{uid}` with an extra ghost key `{ isAdmin: true }` -> DENIED (`hasOnly` check).
5. **Code Scraping (`list`):** Non-admin queries `collection(db, 'unlockCodes')` -> DENIED (`allow list: if isAdmin()`).
6. **Admin Code Minting Spoof:** Non-admin attempts `setDoc(doc(db, 'unlockCodes', 'FAKE-1234-5678'), ...)` -> DENIED.
7. **Reuse Spent Code:** Non-admin attempts to update `/unlockCodes/{codeId}` where `existing().status == 'used'` -> DENIED.
8. **Code Redemption Without Target Update:** User updates `/unlockCodes/{codeId}` to `'used'` in isolation without atomically setting `userEntitlements/{uid}.unlockedPermanent = true` -> DENIED (`getAfter` check).
9. **Spoofed Unverified Email Admin Bypass:** User token has `email == 'arhamamiruddin88@guru.smk.belajar.id'` with `email_verified: false` -> DENIED.
10. **PII Cross-User Report Scrape:** User A attempts `get` or `list` on `/topupReports` belonging to User B -> DENIED.
11. **Self-Approve Pending Topup:** User creates `/topupReports/{id}` with `status: 'approved'` or updates `status` from `'pending'` to `'approved'` -> DENIED.
12. **Client Timestamp Tampering / DANA QR Hijack:** User updates `appConfig/topup` with attacker QR URL or writes `createdAt` different from `request.time` -> DENIED.
