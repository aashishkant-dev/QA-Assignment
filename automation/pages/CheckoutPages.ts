/** Step One: "Checkout: Your Information" (/checkout-step-one.html) */
export class CheckoutStepOnePage {
  private firstNameInput = () => cy.get('#first-name');
  private lastNameInput = () => cy.get('#last-name');
  private postalCodeInput = () => cy.get('#postal-code');
  private continueButton = () => cy.get('[data-test="continue"]');
  private cancelButton = () => cy.get('[data-test="cancel"]');
  private errorBanner = () => cy.get('[data-test="error"]');

  assertLoaded(): this {
    cy.url().should('include', '/checkout-step-one.html');
    return this;
  }

  fillInfo(firstName: string, lastName: string, postalCode: string): this {
    if (firstName) this.firstNameInput().clear().type(firstName);
    if (lastName) this.lastNameInput().clear().type(lastName);
    if (postalCode) this.postalCodeInput().clear().type(postalCode);
    return this;
  }

  continue(): this {
    this.continueButton().click();
    return this;
  }

  cancel(): this {
    this.cancelButton().click();
    return this;
  }

  getErrorMessage() {
    return this.errorBanner();
  }
}

/** Step Two: "Checkout: Overview" (/checkout-step-two.html) */
export class CheckoutStepTwoPage {
  private finishButton = () => cy.get('[data-test="finish"]');
  private cancelButton = () => cy.get('[data-test="cancel"]');
  private subtotalLabel = () => cy.get('[data-test="subtotal-label"]');
  private taxLabel = () => cy.get('[data-test="tax-label"]');
  private totalLabel = () => cy.get('[data-test="total-label"]');
  private itemPrices = () => cy.get('[data-test="inventory-item-price"]');

  assertLoaded(): this {
    cy.url().should('include', '/checkout-step-two.html');
    return this;
  }

  getSubtotalText() {
    return this.subtotalLabel();
  }

  getTaxText() {
    return this.taxLabel();
  }

  getTotalText() {
    return this.totalLabel();
  }

  getItemPrices() {
    return this.itemPrices();
  }

  finish(): this {
    this.finishButton().click();
    return this;
  }

  cancel(): this {
    this.cancelButton().click();
    return this;
  }
}

/** Step Three: "Checkout: Complete!" (/checkout-complete.html) */
export class CheckoutCompletePage {
  private completeHeader = () => cy.get('[data-test="complete-header"]');
  private backHomeButton = () => cy.get('[data-test="back-to-products"]');

  assertLoaded(): this {
    cy.url().should('include', '/checkout-complete.html');
    return this;
  }

  getConfirmationHeader() {
    return this.completeHeader();
  }

  backToProducts(): this {
    this.backHomeButton().click();
    return this;
  }
}
