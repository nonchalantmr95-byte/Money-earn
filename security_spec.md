# AIRTIMEFLIP Firestore Security Specification

## 1. Data Invariants
1. **PII Isolation**: Private user fields (`email`, wallet balances) reside strictly in `/users/{userId}` and are readable/writable only by `request.auth.uid == userId`. Public leaderboard queries read only `/publicProfiles/{userId}`, which contains zero PII.
2. **Ownership Integrity**: Every user-scoped document (`taskSubmissions`, `transactions`, `notifications`) must carry `userId == request.auth.uid` on creation and preserve `userId` immutably.
3. **Referral Anti-Fraud**: A referral document `/referrals/{referralId}` must use `referralId == request.auth.uid` (one referral per referred user), must reference an existing `/publicProfiles/{referrerUid}`, cannot be self-referred (`referrerUid != request.auth.uid`), and locks `rewardAmount == 500`.
4. **Terminal State & Task Lock**: Once a `taskSubmissions` entry transitions from `'pending'` to `'completed'`, no further updates are permitted.
5. **Temporal Integrity**: All `createdAt` and `updatedAt` timestamps must match `request.time`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Self-Referral Attack**: `referrals/userB` with `{ referrerUid: "userB", referredUid: "userB", rewardAmount: 500 }` -> `PERMISSION_DENIED`.
2. **Inflated Referral Reward**: `referrals/userB` with `{ referrerUid: "userA", referredUid: "userB", rewardAmount: 999999 }` -> `PERMISSION_DENIED`.
3. **Duplicate Referral Farming**: `referrals/customId_99` by `userB` -> `PERMISSION_DENIED` (`referralId != request.auth.uid`).
4. **Cross-User PII Read**: `get /users/victimUid` by `attackerUid` -> `PERMISSION_DENIED`.
5. **Cross-User Wallet Tampering**: `update /users/victimUid` by `attackerUid` -> `PERMISSION_DENIED`.
6. **Shadow Field Injection on User**: `create /users/attackerUid` with extra field `isAdmin: true` -> `PERMISSION_DENIED`.
7. **Unbounded String Poisoning**: `create /taskSubmissions/sub1` with 2000-char `handleSubmitted` -> `PERMISSION_DENIED`.
8. **Invalid ID Poisoning**: `create /transactions/bad$id` -> `PERMISSION_DENIED`.
9. **Client Timestamp Forgery**: `create /transactions/tx1` with backdated `createdAt` -> `PERMISSION_DENIED`.
10. **Terminal Task Re-opening**: `update /taskSubmissions/sub1` changing `status` from `'completed'` back to `'pending'` -> `PERMISSION_DENIED`.
11. **Unscoped List Query**: `list /transactions` without `where('userId', '==', uid)` -> `PERMISSION_DENIED`.
12. **Inflated Task Reward**: `create /taskSubmissions/sub2` with `rewardAmount: 50000` -> `PERMISSION_DENIED`.
