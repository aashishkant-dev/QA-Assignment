# QA Assignment

Automated tests for saucedemo.com and fakestoreapi.com, plus manual test cases for a
booking system spec.

## Manual test cases

93 test cases — Login, Change Password, Forgot Password (reset link), Client Registration,
Booking Creation.

- Google Sheet: https://docs.google.com/spreadsheets/d/1rGlsPtN_3qHp2Z3ONAnk2ADrKIja1AdII8FlwUgKXDQ/edit?usp=sharing
- Local copy: [`Service_Booking_Management_Test_Cases.xlsx`](Service_Booking_Management_Test_Cases.xlsx)

## What's here

| Folder | What it is |
|---|---|
| `automation/` | UI tests (Cypress + TypeScript) — saucedemo.com |
| `api/cypress/` | API tests (Cypress + TypeScript) — fakestoreapi.com |
| `api/postman/` | Same API tests as a Postman collection — see `api/postman/README.md` |
| `.github/workflows/` | GitHub Actions CI |

## How to run it

```bash
npm install

npm test                # all Cypress tests (UI + API)
npm run test:ui          # saucedemo only
npm run test:api         # fakestoreapi only
npm run cy:open           # interactive Cypress runner

npm run test:postman              # Postman collection via Newman
npm run test:postman-login-ddt    # just the 19-scenario login data-driven test
```

Everything was actually run against the live sites — not just written and assumed to work.

## CI/CD

Push this to GitHub and `.github/workflows/test-suite.yml` runs everything automatically:
Cypress and Postman/Newman, in parallel. Triggers on every push/PR to `main`, once a day at
midnight UTC, and manually from the Actions tab. No secrets needed.
