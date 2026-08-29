import { defineConfig } from 'cypress';

export default defineConfig({
  // Nothing in this project reads Cypress.env() from spec/browser code (see
  // api/cypress/helpers/apiUrl.ts for why: it uses a plain constant instead),
  // so the insecure default is turned off rather than left to warn on every run.
  allowCypressEnv: false,
  viewportWidth: 1280,
  viewportHeight: 800,
  defaultCommandTimeout: 8000,
  retries: {
    runMode: 1,
    openMode: 0,
  },
  video: false,
  screenshotOnRunFailure: true,
  fixturesFolder: 'automation/fixtures',
  e2e: {
    // saucedemo is the UI target; fakestoreapi specs (under api/cypress) use
    // absolute URLs via apiUrl() and are unaffected by baseUrl.
    baseUrl: 'https://www.saucedemo.com',
    // Two independent spec folders, one Cypress project: automation/ (UI-only)
    // and api/cypress/ (API-only). Each spec imports its own page objects /
    // helpers directly, so no shared supportFile is needed.
    specPattern: ['automation/e2e/**/*.cy.ts', 'api/cypress/e2e/**/*.cy.ts'],
    supportFile: false,
    setupNodeEvents(_on, _config) {
      // no custom node event listeners needed yet
    },
  },
});
