# IMI CENTER – Admin panel guide

Open `dashboard.html` (or `/admin/`) and sign in with email + password.

## Quick start (simple mode, current)
Only do steps 1 and 2 below. Every user you add in Authentication is a full admin; `admins` documents are NOT needed. To use staff roles later, set `SIMPLE_MODE=false` in `firebase-auth.js`, switch the rules to the STRICT functions, and do step 3.

## One-time setup (5 minutes)
1. **Firebase Console → Authentication → Sign-in method**: enable *Email/Password*. Under *Users* click *Add user* for each person (owner, staff).
2. **Firestore → Rules**: paste the whole `firestore.rules` file and **Publish**.
3. **Give each person access.** Copy the user's **UID** from Authentication → Users. In Firestore create a collection `admins`, document ID = that UID, fields:
   - `role` (string): `admin` (full access) or `staff` (no delete, no Team page)
   - `active` (boolean): `true`  (set `false` to switch someone off instantly)
   - `email` (string, optional, for your reference)
   A signed-in user without this document sees "No access" and cannot read or write anything.
4. In the panel: **Team & branches** → add the people/branches orders can be assigned to.

## What the panel does
- **Services & content**: add / edit / publish / unpublish / delete; category; title, description, benefits, eligibility, documents, application process, FAQs (English + Hindi); official link; IMI service fee + government fee + fee note; Featured star; JSON import & backup export.
  New JSON keys: `benefits`, `eligibility`, `process` (lists), `faqs` (list of `{q,a}`), `govFee`, `feeNote`, `featured`.
- **Orders**: all requests with ID, customer, mobile, service, date, status; assign to staff/branch; internal notes; Call / WhatsApp buttons; payment status, method and transaction reference; CSV export.
- **Updates**: jobs, admissions, admit cards, results, important dates, announcements. An official source link is required to publish (enforced in the panel and in the rules). Shown to visitors on `updates.html`.

## Roles
| | admin | staff |
|---|---|---|
| Orders: view / update / assign | yes | yes |
| Services & Updates: add / edit / publish | yes | yes |
| Delete services, updates, orders | yes | no |
| Team & branches page | yes | no |
