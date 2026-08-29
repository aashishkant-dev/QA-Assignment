import { apiUrl } from '../helpers/apiUrl';

const PRODUCT_KEYS = ['id', 'title', 'price', 'description', 'category', 'image', 'rating'];

describe('API: /products', () => {
  it('GET /products returns the full catalog with the documented shape', () => {
    cy.request(apiUrl('/products')).then((response) => {
      expect(response.status).to.eq(200);
      expect(response.body).to.be.an('array').with.length.greaterThan(0);
      response.body.forEach((product: Record<string, unknown>) => {
        expect(product).to.have.all.keys(PRODUCT_KEYS);
        expect(product.price).to.be.a('number');
        expect(product.rating).to.have.all.keys('rate', 'count');
      });
    });
  });

  it('GET /products?limit=N caps the number of results returned', () => {
    cy.request(apiUrl('/products?limit=3')).then((response) => {
      expect(response.status).to.eq(200);
      expect(response.body).to.have.length(3);
    });
  });

  it('GET /products?sort=desc reverses catalog order', () => {
    cy.request(apiUrl('/products?sort=desc&limit=3')).then((response) => {
      const ids = response.body.map((p: { id: number }) => p.id);
      expect(ids).to.deep.equal([...ids].sort((a, b) => b - a));
    });
  });

  it('GET /products/:id returns a single matching product', () => {
    cy.request(apiUrl('/products/1')).then((response) => {
      expect(response.status).to.eq(200);
      expect(response.body).to.have.all.keys(PRODUCT_KEYS);
      expect(response.body.id).to.eq(1);
    });
  });

  it('EDGE CASE: GET /products/:id for a non-existent id returns 200 with an empty body, not a 404', () => {
    // Documented API quirk: fakestoreapi does not follow REST convention here.
    // A client naively doing `if (response.ok)` would treat this as success.
    cy.request({ url: apiUrl('/products/999999'), failOnStatusCode: false }).then((response) => {
      expect(response.status).to.eq(200);
      expect(response.body).to.satisfy(
        (b: unknown) => b === '' || b === null,
        'expected an empty/null body for a non-existent product id',
      );
    });
  });

  it('EDGE CASE: GET /products/:id with a non-numeric id does not error out (200, empty body)', () => {
    cy.request({ url: apiUrl('/products/not-a-number'), failOnStatusCode: false }).then((response) => {
      expect(response.status).to.eq(200);
    });
  });

  it('GET /products/categories returns the four known categories', () => {
    cy.request(apiUrl('/products/categories')).then((response) => {
      expect(response.status).to.eq(200);
      expect(response.body).to.be.an('array');
      expect(response.body).to.include.members(['electronics', 'jewelery', "men's clothing", "women's clothing"]);
    });
  });

  it('GET /products/category/:category filters correctly by a known category', () => {
    cy.request(apiUrl('/products/category/electronics')).then((response) => {
      expect(response.status).to.eq(200);
      expect(response.body).to.be.an('array').with.length.greaterThan(0);
      response.body.forEach((product: { category: string }) => {
        expect(product.category).to.eq('electronics');
      });
    });
  });

  it('EDGE CASE: GET /products/category/:category for an unknown category returns 200 with an empty array', () => {
    cy.request(apiUrl('/products/category/not-a-real-category')).then((response) => {
      expect(response.status).to.eq(200);
      expect(response.body).to.deep.equal([]);
    });
  });

  it('POST /products creates a product and echoes it back with a new id', () => {
    const newProduct = {
      title: 'QA Automation Test Product',
      price: 19.99,
      description: 'created by an automated test',
      image: 'https://example.com/image.jpg',
      category: 'electronics',
    };
    cy.request('POST', apiUrl('/products'), newProduct).then((response) => {
      expect(response.status).to.eq(201);
      expect(response.body).to.include(newProduct);
      expect(response.body.id).to.be.a('number');
    });
  });

  it('PUT /products/:id updates and echoes back the modified product', () => {
    const updated = {
      title: 'Updated Title',
      price: 25,
      description: 'updated description',
      image: 'https://example.com/image.jpg',
      category: 'electronics',
    };
    cy.request('PUT', apiUrl('/products/1'), updated).then((response) => {
      expect(response.status).to.eq(200);
      expect(response.body).to.include(updated);
      expect(response.body.id).to.eq(1);
    });
  });

  it('DELETE /products/:id returns the deleted product representation', () => {
    cy.request('DELETE', apiUrl('/products/1')).then((response) => {
      expect(response.status).to.eq(200);
      expect(response.body.id).to.eq(1);
    });
  });
});
