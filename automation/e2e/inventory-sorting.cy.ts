import { LoginPage } from '../pages/LoginPage';
import { InventoryPage } from '../pages/InventoryPage';

describe('Inventory sorting', () => {
  const inventoryPage = new InventoryPage();

  beforeEach(() => {
    cy.fixture('saucedemo-users').then((users) => {
      new LoginPage().visit().login(users.standard.username, users.standard.password);
    });
    inventoryPage.assertLoaded();
  });

  const parsePrice = (text: string) => Number(text.replace('$', ''));

  it('sorts by name A to Z by default', () => {
    inventoryPage.getProductNames().then(($names) => {
      const names = [...$names].map((el) => el.textContent ?? '');
      const sorted = [...names].sort((a, b) => a.localeCompare(b));
      expect(names).to.deep.equal(sorted);
    });
  });

  it('sorts by name Z to A', () => {
    inventoryPage.sortBy('za');
    inventoryPage.getProductNames().then(($names) => {
      const names = [...$names].map((el) => el.textContent ?? '');
      const sorted = [...names].sort((a, b) => b.localeCompare(a));
      expect(names).to.deep.equal(sorted);
    });
  });

  it('sorts by price low to high', () => {
    inventoryPage.sortBy('lohi');
    inventoryPage.getProductPrices().then(($prices) => {
      const values = [...$prices].map((el) => parsePrice(el.textContent ?? '0'));
      const sorted = [...values].sort((a, b) => a - b);
      expect(values).to.deep.equal(sorted);
    });
  });

  it('sorts by price high to low', () => {
    inventoryPage.sortBy('hilo');
    inventoryPage.getProductPrices().then(($prices) => {
      const values = [...$prices].map((el) => parsePrice(el.textContent ?? '0'));
      const sorted = [...values].sort((a, b) => b - a);
      expect(values).to.deep.equal(sorted);
    });
  });

  it('keeps exactly 6 catalog items visible regardless of sort order', () => {
    inventoryPage.getProductNames().should('have.length', 6);
    inventoryPage.sortBy('hilo');
    inventoryPage.getProductNames().should('have.length', 6);
  });
});
