export class CartPage {
  private cartItems = () => cy.get('[data-test="inventory-item"]');
  private checkoutButton = () => cy.get('[data-test="checkout"]');
  private continueShoppingButton = () => cy.get('[data-test="continue-shopping"]');

  assertLoaded(): this {
    cy.url().should('include', '/cart.html');
    return this;
  }

  getItemNames() {
    return cy.get('[data-test="inventory-item-name"]');
  }

  getItemCount() {
    return this.cartItems().its('length');
  }

  removeItem(productName: string): this {
    cy.contains('[data-test="inventory-item"]', productName).within(() => {
      cy.contains('button', 'Remove').click();
    });
    return this;
  }

  continueShopping(): this {
    this.continueShoppingButton().click();
    return this;
  }

  checkout(): this {
    this.checkoutButton().click();
    return this;
  }
}
