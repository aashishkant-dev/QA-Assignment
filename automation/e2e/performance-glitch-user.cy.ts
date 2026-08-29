import { LoginPage } from '../pages/LoginPage';
import { InventoryPage } from '../pages/InventoryPage';
import { CartPage } from '../pages/CartPage';
import { CheckoutStepOnePage, CheckoutStepTwoPage, CheckoutCompletePage } from '../pages/CheckoutPages';

/**
 * performance_glitch_user: per the assignment brief, "This user has high loading
 * times. Does the site still work as expected?" Measured manually: login alone
 * takes ~6s (vs. sub-second for standard_user). The suite below uses an extended
 * timeout so a slow-but-correct response isn't misreported as a failure, and
 * verifies the full purchase flow still completes correctly under that latency.
 */
describe('performance_glitch_user – functions correctly despite latency', () => {
  const loginPage = new LoginPage();
  const inventoryPage = new InventoryPage();
  const cartPage = new CartPage();
  const stepOne = new CheckoutStepOnePage();
  const stepTwo = new CheckoutStepTwoPage();
  const complete = new CheckoutCompletePage();
  const GLITCH_TIMEOUT = 20_000;

  const loginAsPerformanceGlitchUser = () => {
    cy.fixture('saucedemo-users').then((users) => {
      loginPage.visit().login(users.performanceGlitch.username, users.performanceGlitch.password);
    });
  };

  it('logs in successfully, measurably slower than a floor of 1s, but within a 20s ceiling', () => {
    // Timestamps are captured inside cy.then()/the click chain rather than as plain
    // JS at the top of the test body: Cypress test bodies run synchronously to build
    // the command queue, while the commands themselves execute afterwards — a raw
    // `Date.now()` here would run before beforeEach's queued commands ever fire.
    let startedAt = 0;
    cy.fixture('saucedemo-users').then((users) => {
      loginPage.visit();
      loginPage.typeUsername(users.performanceGlitch.username).typePassword(users.performanceGlitch.password);
      cy.then(() => {
        startedAt = Date.now();
      });
      loginPage.submit();
    });
    cy.get('[data-test="inventory-list"]', { timeout: GLITCH_TIMEOUT })
      .should('be.visible')
      .then(() => {
        const elapsed = Date.now() - startedAt;
        cy.log(`login → inventory render took ${elapsed}ms`);
        expect(elapsed, 'expected a noticeable glitch delay').to.be.greaterThan(1000);
        expect(elapsed, 'expected login to still eventually succeed').to.be.lessThan(GLITCH_TIMEOUT);
      });
  });

  it('can still add items to the cart correctly', () => {
    loginAsPerformanceGlitchUser();
    cy.get('[data-test="inventory-list"]', { timeout: GLITCH_TIMEOUT }).should('be.visible');
    inventoryPage.addToCart('Sauce Labs Backpack');
    inventoryPage.getCartBadge().should('have.text', '1');
  });

  it('can still complete a full checkout end to end', () => {
    loginAsPerformanceGlitchUser();
    cy.get('[data-test="inventory-list"]', { timeout: GLITCH_TIMEOUT }).should('be.visible');
    inventoryPage.addToCart('Sauce Labs Backpack');
    inventoryPage.openCart();
    cartPage.assertLoaded();
    cartPage.checkout();
    stepOne.assertLoaded();
    stepOne.fillInfo('John', 'Doe', '12345').continue();
    stepTwo.assertLoaded();
    stepTwo.finish();
    complete.assertLoaded();
    complete.getConfirmationHeader().should('contain.text', 'Thank you for your order!');
  });
});
