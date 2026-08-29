import { LoginPage } from '../pages/LoginPage';
import { InventoryPage } from '../pages/InventoryPage';

describe('Login', () => {
  const loginPage = new LoginPage();
  let users: Record<string, { username: string; password: string }>;

  before(() => {
    cy.fixture('saucedemo-users').then((data) => {
      users = data;
    });
  });

  beforeEach(() => {
    loginPage.visit();
  });

  it('standard_user logs in successfully and lands on the inventory page', () => {
    loginPage.login(users.standard.username, users.standard.password);
    new InventoryPage().assertLoaded();
  });

  it('locked_out_user is blocked with an explicit lockout message', () => {
    loginPage.login(users.lockedOut.username, users.lockedOut.password);
    loginPage
      .getErrorMessage()
      .should('be.visible')
      .and('contain.text', 'Sorry, this user has been locked out.');
    loginPage.assertStillOnLoginPage();
  });

  it('problem_user is able to log in (the defect is visual, not auth)', () => {
    loginPage.login(users.problem.username, users.problem.password);
    new InventoryPage().assertLoaded();
  });

  it('performance_glitch_user eventually logs in despite a slow response', () => {
    loginPage.typeUsername(users.performanceGlitch.username).typePassword(users.performanceGlitch.password);
    const startedAt = Date.now();
    loginPage.submit();
    // this user is known to take several seconds; assert against a generous
    // ceiling rather than the default command timeout so a slow-but-working
    // login isn't mistaken for a broken one.
    new InventoryPage().assertLoaded();
    cy.then(() => {
      cy.log(`performance_glitch_user login took ${Date.now() - startedAt}ms`);
    });
  });

  it('rejects an unregistered username / password combination', () => {
    loginPage.login('invalid_user', 'wrong_password');
    loginPage
      .getErrorMessage()
      .should('be.visible')
      .and('contain.text', 'Username and password do not match any user in this service');
    loginPage.assertStillOnLoginPage();
  });

  it('rejects a valid username paired with the wrong password', () => {
    loginPage.login(users.standard.username, 'not_the_real_password');
    loginPage.getErrorMessage().should('contain.text', 'do not match any user in this service');
    loginPage.assertStillOnLoginPage();
  });

  it('requires a username when the field is left blank', () => {
    loginPage.typePassword(users.standard.password).submit();
    loginPage.getErrorMessage().should('contain.text', 'Username is required');
  });

  it('requires a password when the field is left blank', () => {
    loginPage.typeUsername(users.standard.username).submit();
    loginPage.getErrorMessage().should('contain.text', 'Password is required');
  });

  it('requires both fields when the form is submitted empty', () => {
    loginPage.submit();
    loginPage.getErrorMessage().should('contain.text', 'Username is required');
  });

  it('trims/ignores leading-trailing whitespace consistently (does not silently authenticate)', () => {
    loginPage.login(`  ${users.standard.username}  `, users.standard.password);
    // saucedemo does not trim credentials, so padded whitespace is treated as
    // an unknown user rather than being normalized away.
    loginPage.getErrorMessage().should('contain.text', 'do not match any user in this service');
  });

  it('treats the username as case-sensitive', () => {
    loginPage.login(users.standard.username.toUpperCase(), users.standard.password);
    loginPage.getErrorMessage().should('contain.text', 'do not match any user in this service');
  });

  it('the error banner can be dismissed via its close button', () => {
    loginPage.login('invalid_user', 'wrong_password');
    loginPage.getErrorMessage().should('be.visible');
    loginPage.dismissError();
    loginPage.getErrorMessage().should('not.exist');
  });

  it('blocks direct navigation to an authenticated route without a session', () => {
    cy.visit('/inventory.html', { failOnStatusCode: false });
    loginPage
      .getErrorMessage()
      .should('contain.text', "You can only access '/inventory.html' when you are logged in.");
    loginPage.assertStillOnLoginPage();
  });
});
