import { apiUrl } from '../helpers/apiUrl';

describe('API: /carts', () => {
  it('GET /carts returns the full list of carts with the documented shape', () => {
    cy.request(apiUrl('/carts')).then((response) => {
      expect(response.status).to.eq(200);
      expect(response.body).to.be.an('array').with.length.greaterThan(0);
      response.body.forEach((cart: Record<string, unknown>) => {
        expect(cart).to.include.keys('id', 'userId', 'date', 'products');
        expect(cart.products).to.be.an('array');
      });
    });
  });

  it('GET /carts/:id returns a single cart matching that id', () => {
    cy.request(apiUrl('/carts/1')).then((response) => {
      expect(response.status).to.eq(200);
      expect(response.body.id).to.eq(1);
      expect(response.body.products.length).to.be.greaterThan(0);
      response.body.products.forEach((line: Record<string, unknown>) => {
        expect(line).to.include.keys('productId', 'quantity');
      });
    });
  });

  it('GET /carts/user/:userId returns only that user’s carts', () => {
    cy.request(apiUrl('/carts/user/1')).then((response) => {
      expect(response.status).to.eq(200);
      expect(response.body).to.be.an('array');
      response.body.forEach((cart: { userId: number }) => {
        expect(cart.userId).to.eq(1);
      });
    });
  });

  it('POST /carts creates a cart for the given user and products', () => {
    const newCart = {
      userId: 1,
      date: '2026-08-28',
      products: [
        { productId: 1, quantity: 2 },
        { productId: 3, quantity: 1 },
      ],
    };
    cy.request('POST', apiUrl('/carts'), newCart).then((response) => {
      expect(response.status).to.eq(201);
      expect(response.body.userId).to.eq(newCart.userId);
      expect(response.body.products).to.deep.equal(newCart.products);
      expect(response.body.id).to.be.a('number');
    });
  });

  it('EDGE CASE: POST /carts with an empty products array is still accepted (no server-side minimum)', () => {
    cy.request({
      method: 'POST',
      url: apiUrl('/carts'),
      body: { userId: 1, date: '2026-08-28', products: [] },
      failOnStatusCode: false,
    }).then((response) => {
      expect(response.status).to.eq(201);
      expect(response.body.products).to.deep.equal([]);
    });
  });

  it('PUT /carts/:id updates and echoes back the modified cart', () => {
    const updated = { userId: 1, date: '2026-08-28', products: [{ productId: 2, quantity: 5 }] };
    cy.request('PUT', apiUrl('/carts/1'), updated).then((response) => {
      expect(response.status).to.eq(200);
      expect(response.body.id).to.eq(1);
      expect(response.body.products).to.deep.equal(updated.products);
    });
  });

  it('DELETE /carts/:id returns the deleted cart representation', () => {
    cy.request('DELETE', apiUrl('/carts/1')).then((response) => {
      expect(response.status).to.eq(200);
      expect(response.body.id).to.eq(1);
    });
  });
});
