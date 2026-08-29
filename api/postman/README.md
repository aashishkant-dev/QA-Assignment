# Postman Collection — fakestoreapi.com

```
api/postman/
  fakestoreapi.postman_collection.json    <- import this
  fakestoreapi.postman_environment.json   <- and this
  data/
    login-ddt-data.json                    <- NOT an import — see Step 4 below
```

The data file lives in its own `data/` folder on purpose, separate from the two files above
it: only the collection and the environment are things Postman's **Import** button knows
how to open. A plain data array like `login-ddt-data.json` isn't a collection or an
environment, so Import silently skips it if you select it there too. It's only ever used by
*attaching* it at run time (Step 4) — never by importing it.

Everything here was actually run against the live API and passes.

## What's in it

- **Auth**
  - `Login - Valid User` — one plain request, saves the token.
  - `Login - Data Driven Tests` — 19 login scenarios from `data/login-ddt-data.json`: valid
    login, wrong password/username, missing/empty/`null` fields, whitespace, case
    sensitivity, SQL injection, wrong data types, extra fields, an oversized username. Each
    one checks its own specific expected status **and** (a real token, or the exact expected
    error text) — not just "was it 2xx or 4xx."
  - `Login - Malformed JSON Body`, `Login - Wrong HTTP Method (GET)`,
    `Login - Non-JSON Content-Type` — 3 requests covering ways to break the request itself,
    which don't fit as DDT rows.
- **Products / Carts / Users** — get-all, get-one, add, update, delete for each, plus one
  "not found" edge case per resource.

## How to run it — Postman app

1. **Import** → select only `fakestoreapi.postman_collection.json` and
   `fakestoreapi.postman_environment.json`.
2. Top-right dropdown → select **"FakeStoreAPI - Test Environment"**.
3. Click the collection → **Run**. Fires every request once — the DDT request defaults to
   one valid-login check when no data file is attached, so this works immediately.
4. For the real 19-case login test: open the Runner again, tick only **"Login - Data Driven
   Tests"**, find the **Data** section and attach `data/login-ddt-data.json` from disk.
   Confirm the Runner says **"19 iterations"** before clicking Run — if it still says "1,"
   the file didn't load; re-select it.

## How to run it — command line (Newman)

```bash
npm install
npm run test:postman               # whole collection once (22 requests, 41 checks)
npm run test:postman-login-ddt     # 19-row login data-driven test (57 checks)
```

## How the DDT request builds 19 different bodies

Some rows need a real number or array, not a string, and some need a field *missing*
entirely, not just empty. A **pre-request script** on `Login - Data Driven Tests` reads the
current row via `pm.iterationData` (which keeps real JSON types, unlike `{{variable}}`
text substitution) and builds the exact body for that row. The **test script** then checks
the response against what that row expects. Both are visible in the request's Pre-request
Script / Tests tabs in Postman.
