export type SortOption = 'az' | 'za' | 'lohi' | 'hilo';

/**
 * Page Object for the post-login product listing (/inventory.html).
 * Locators are scoped by product name via cy.contains(...).within(...) rather than
 * guessed per-product id slugs, so the object keeps working if product copy/order changes.
 */
export class InventoryPage {
  private inventoryList = () => cy.get('[data-test="inventory-list"]');
  private inventoryItems = () => cy.get('[data-test="inventory-item"]');
  private sortDropdown = () => cy.get('[data-test="product-sort-container"]');
  private cartBadge = () => cy.get('[data-test="shopping-cart-badge"]');
  private cartLink = () => cy.get('[data-test="shopping-cart-link"]');
  private burgerMenuButton = () => cy.get('#react-burger-menu-btn');
  private logoutLink = () => cy.get('[data-test="logout-sidebar-link"]');
  private resetAppStateLink = () => cy.get('[data-test="reset-sidebar-link"]');

  assertLoaded(): this {
    this.inventoryList().should('be.visible');
    cy.url().should('include', '/inventory.html');
    return this;
  }

  private itemContainer(productName: string) {
    return cy.contains('[data-test="inventory-item"]', productName);
  }

  addToCart(productName: string): this {
    this.itemContainer(productName).within(() => {
      cy.contains('button', 'Add to cart').click();
    });
    return this;
  }

  removeFromCart(productName: string): this {
    this.itemContainer(productName).within(() => {
      cy.contains('button', 'Remove').click();
    });
    return this;
  }

  getProductNames() {
    return cy.get('[data-test="inventory-item-name"]');
  }

  getProductPrices() {
    return cy.get('[data-test="inventory-item-price"]');
  }

  getProductImageSrc(productName: string) {
    return this.itemContainer(productName).find('img').invoke('attr', 'src');
  }

  getAllProductImageSrcs() {
    return this.inventoryItems()
      .find('img')
      .then(($imgs) => Cypress._.map($imgs.toArray(), (img) => img.getAttribute('src')));
  }

  sortBy(option: SortOption): this {
    this.sortDropdown().select(option);
    return this;
  }

  getCartBadge() {
    return this.cartBadge();
  }

  assertCartBadgeAbsent(): this {
    this.cartBadge().should('not.exist');
    return this;
  }

  openCart(): this {
    this.cartLink().click();
    return this;
  }

  openBurgerMenu(): this {
    this.burgerMenuButton().click();
    return this;
  }

  logout(): this {
    this.openBurgerMenu();
    this.logoutLink().should('be.visible').click();
    return this;
  }

  resetAppState(): this {
    this.openBurgerMenu();
    this.resetAppStateLink().should('be.visible').click();
    return this;
  }
}
