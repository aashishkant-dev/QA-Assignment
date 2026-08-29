/**
 * Page Object for https://www.saucedemo.com (login screen).
 * All six seeded accounts share the password "secret_sauce".
 */
export class LoginPage {
  private usernameInput = () => cy.get('#user-name');
  private passwordInput = () => cy.get('#password');
  private loginButton = () => cy.get('#login-button');
  private errorBanner = () => cy.get('[data-test="error"]');
  private errorDismissButton = () => cy.get('[data-test="error-button"]');

  visit(): this {
    cy.visit('/');
    this.loginButton().should('be.visible');
    return this;
  }

  typeUsername(username: string): this {
    this.usernameInput().clear().type(username);
    return this;
  }

  typePassword(password: string): this {
    this.passwordInput().clear().type(password);
    return this;
  }

  submit(): this {
    this.loginButton().click();
    return this;
  }

  login(username: string, password: string): this {
    return this.typeUsername(username).typePassword(password).submit();
  }

  getErrorMessage() {
    return this.errorBanner();
  }

  dismissError(): this {
    this.errorDismissButton().click();
    return this;
  }

  assertStillOnLoginPage(): this {
    cy.url().should('eq', 'https://www.saucedemo.com/');
    this.loginButton().should('be.visible');
    return this;
  }
}
