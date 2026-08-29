import { LoginPage } from '../pages/LoginPage';
import { InventoryPage } from '../pages/InventoryPage';

/**
 * problem_user: per the assignment brief, "Images are not loading for this user."
 * Verified manually: every product image resolves to the same placeholder asset
 * (a "sl-404-*" file) regardless of which product it belongs to, instead of each
 * product getting its own distinct image. These tests assert that broken-image
 * signature rather than a brittle exact filename, so they still catch the bug if
 * the placeholder asset is renamed later.
 */
describe('problem_user – known image defect', () => {
  const inventoryPage = new InventoryPage();

  beforeEach(() => {
    cy.fixture('saucedemo-users').then((users) => {
      new LoginPage().visit().login(users.problem.username, users.problem.password);
    });
    inventoryPage.assertLoaded();
  });

  it('logs in successfully (the defect is visual only, not an auth failure)', () => {
    inventoryPage.getProductNames().should('have.length', 6);
  });

  it('BUG: all product images share the identical broken-placeholder src instead of unique images', () => {
    inventoryPage.getAllProductImageSrcs().then((srcs) => {
      expect(srcs).to.have.length(6);
      const distinct = new Set(srcs);
      // A healthy catalog should serve 6 distinct images. This asserts the
      // reported defect: they all collapse onto a single placeholder.
      expect(distinct.size, `expected all images identical (broken), got: ${[...distinct]}`).to.eq(1);
    });
  });

  it('core shopping flow still functions despite the broken images', () => {
    inventoryPage.addToCart('Sauce Labs Backpack');
    inventoryPage.getCartBadge().should('have.text', '1');
  });
});
