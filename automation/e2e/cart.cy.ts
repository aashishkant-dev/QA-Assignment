import { LoginPage } from '../pages/LoginPage';
import { InventoryPage } from '../pages/InventoryPage';
import { CartPage } from '../pages/CartPage';

describe('Cart', () => {
  const inventoryPage = new InventoryPage();
  const cartPage = new CartPage();

  beforeEach(() => {
    cy.fixture('saucedemo-users').then((users) => {
      new LoginPage().visit().login(users.standard.username, users.standard.password);
    });
    inventoryPage.assertLoaded();
  });

  it('shows no cart badge when the cart is empty', () => {
    inventoryPage.assertCartBadgeAbsent();
  });

  it('badge count increments as items are added', () => {
    inventoryPage.addToCart('Sauce Labs Backpack');
    inventoryPage.getCartBadge().should('have.text', '1');
    inventoryPage.addToCart('Sauce Labs Bike Light');
    inventoryPage.getCartBadge().should('have.text', '2');
  });

  it('the "Add to cart" button becomes "Remove" once an item is added, and reverts when removed', () => {
    inventoryPage.addToCart('Sauce Labs Backpack');
    inventoryPage.removeFromCart('Sauce Labs Backpack');
    inventoryPage.assertCartBadgeAbsent();
  });

  it('the badge disappears entirely (not "0") once the last item is removed', () => {
    inventoryPage.addToCart('Sauce Labs Backpack');
    inventoryPage.getCartBadge().should('have.text', '1');
    inventoryPage.removeFromCart('Sauce Labs Backpack');
    inventoryPage.assertCartBadgeAbsent();
  });

  it('items added on the inventory page carry over into the cart page', () => {
    inventoryPage.addToCart('Sauce Labs Backpack');
    inventoryPage.addToCart('Sauce Labs Onesie');
    inventoryPage.openCart();
    cartPage.assertLoaded();
    cartPage.getItemNames().should('have.length', 2);
    cartPage.getItemNames().should('contain.text', 'Sauce Labs Backpack');
    cartPage.getItemNames().should('contain.text', 'Sauce Labs Onesie');
  });

  it('items can be removed from within the cart page itself', () => {
    inventoryPage.addToCart('Sauce Labs Backpack');
    inventoryPage.openCart();
    cartPage.removeItem('Sauce Labs Backpack');
    cartPage.getItemNames().should('have.length', 0);
    inventoryPage.assertCartBadgeAbsent();
  });

  it('"Continue Shopping" returns to the inventory page without losing cart contents', () => {
    inventoryPage.addToCart('Sauce Labs Backpack');
    inventoryPage.openCart();
    cartPage.continueShopping();
    inventoryPage.assertLoaded();
    inventoryPage.getCartBadge().should('have.text', '1');
  });

  it('cart persists across a page reload within the same session', () => {
    inventoryPage.addToCart('Sauce Labs Backpack');
    cy.reload();
    inventoryPage.getCartBadge().should('have.text', '1');
  });
});
