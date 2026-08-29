import { LoginPage } from '../pages/LoginPage';
import { InventoryPage } from '../pages/InventoryPage';
import { CartPage } from '../pages/CartPage';
import { CheckoutStepOnePage, CheckoutStepTwoPage, CheckoutCompletePage } from '../pages/CheckoutPages';

describe('Checkout', () => {
  const inventoryPage = new InventoryPage();
  const cartPage = new CartPage();
  const stepOne = new CheckoutStepOnePage();
  const stepTwo = new CheckoutStepTwoPage();
  const complete = new CheckoutCompletePage();

  const goToCheckoutStepOne = () => {
    inventoryPage.addToCart('Sauce Labs Backpack');
    inventoryPage.openCart();
    cartPage.checkout();
    stepOne.assertLoaded();
  };

  beforeEach(() => {
    cy.fixture('saucedemo-users').then((users) => {
      new LoginPage().visit().login(users.standard.username, users.standard.password);
    });
    inventoryPage.assertLoaded();
  });

  it('completes a full checkout for a single item end to end', () => {
    goToCheckoutStepOne();
    stepOne.fillInfo('John', 'Doe', '12345').continue();
    stepTwo.assertLoaded();
    stepTwo.finish();
    complete.assertLoaded();
    complete.getConfirmationHeader().should('contain.text', 'Thank you for your order!');
  });

  it('completes checkout for multiple items and returns to an empty cart on the home page', () => {
    inventoryPage.addToCart('Sauce Labs Backpack');
    inventoryPage.addToCart('Sauce Labs Onesie');
    inventoryPage.openCart();
    cartPage.checkout();
    stepOne.fillInfo('Jane', 'Smith', '90210').continue();
    stepTwo.finish();
    complete.assertLoaded();
    complete.backToProducts();
    inventoryPage.assertLoaded();
    inventoryPage.assertCartBadgeAbsent();
  });

  it('requires first name before proceeding past step one', () => {
    goToCheckoutStepOne();
    stepOne.fillInfo('', 'Doe', '12345').continue();
    stepOne.getErrorMessage().should('contain.text', 'First Name is required');
  });

  it('requires last name before proceeding past step one', () => {
    goToCheckoutStepOne();
    stepOne.fillInfo('John', '', '12345').continue();
    stepOne.getErrorMessage().should('contain.text', 'Last Name is required');
  });

  it('requires postal code before proceeding past step one', () => {
    goToCheckoutStepOne();
    stepOne.fillInfo('John', 'Doe', '').continue();
    stepOne.getErrorMessage().should('contain.text', 'Postal Code is required');
  });

  it('the order summary total equals item total plus 8% tax', () => {
    goToCheckoutStepOne();
    stepOne.fillInfo('John', 'Doe', '12345').continue();
    stepTwo.assertLoaded();
    stepTwo.getSubtotalText().invoke('text').then((subtotalText) => {
      const subtotal = Number(subtotalText.replace('Item total: $', ''));
      stepTwo.getTaxText().invoke('text').then((taxText) => {
        const tax = Number(taxText.replace('Tax: $', ''));
        expect(tax).to.be.closeTo(subtotal * 0.08, 0.01);
        stepTwo.getTotalText().invoke('text').then((totalText) => {
          const total = Number(totalText.replace('Total: $', ''));
          expect(total).to.be.closeTo(subtotal + tax, 0.01);
        });
      });
    });
  });

  it('cancelling from step one returns to the cart without losing items', () => {
    goToCheckoutStepOne();
    stepOne.cancel();
    cy.url().should('include', '/cart.html');
    cartPage.getItemNames().should('have.length', 1);
  });

  it('cancelling from step two returns to the inventory page and keeps the cart intact', () => {
    goToCheckoutStepOne();
    stepOne.fillInfo('John', 'Doe', '12345').continue();
    stepTwo.assertLoaded();
    stepTwo.cancel();
    cy.url().should('include', '/inventory.html');
    inventoryPage.getCartBadge().should('have.text', '1');
  });

  it('EDGE CASE: checkout-step-two is reachable by direct URL while logged in, bypassing the name/postal-code form', () => {
    // There is no route guard enforcing step order once a session exists (unlike the
    // top-level "must be logged in" guard covered in login.cy.ts). Documented here as
    // a known gap rather than asserted as a redirect, since the app does not redirect.
    inventoryPage.addToCart('Sauce Labs Backpack');
    cy.visit('/checkout-step-two.html', { failOnStatusCode: false });
    stepTwo.assertLoaded();
    stepTwo.getSubtotalText().should('contain.text', '$29.99');
  });
});
