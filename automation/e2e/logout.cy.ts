import { LoginPage } from '../pages/LoginPage';
import { InventoryPage } from '../pages/InventoryPage';

describe('Logout', () => {
  const loginPage = new LoginPage();
  const inventoryPage = new InventoryPage();

  beforeEach(() => {
    cy.fixture('saucedemo-users').then((users) => {
      loginPage.visit().login(users.standard.username, users.standard.password);
    });
    inventoryPage.assertLoaded();
  });

  it('returns the user to the login page', () => {
    inventoryPage.logout();
    loginPage.assertStillOnLoginPage();
  });

  it('ends the session so protected routes are guarded again', () => {
    inventoryPage.logout();
    cy.visit('/inventory.html', { failOnStatusCode: false });
    loginPage
      .getErrorMessage()
      .should('contain.text', "You can only access '/inventory.html' when you are logged in.");
  });

  it('EDGE CASE: cart contents survive logout and are still present on the next login', () => {
    // Verified manually: logout does not clear cart state (it is kept in
    // localStorage, independent of the session). Documented as observed
    // behavior rather than assumed — worth flagging to product/design since
    // a shared/kiosk device would leak the previous user's cart.
    inventoryPage.addToCart('Sauce Labs Backpack');
    inventoryPage.getCartBadge().should('have.text', '1');
    inventoryPage.logout();

    cy.fixture('saucedemo-users').then((users) => {
      loginPage.login(users.standard.username, users.standard.password);
    });
    inventoryPage.assertLoaded();
    inventoryPage.getCartBadge().should('have.text', '1');
  });
});
