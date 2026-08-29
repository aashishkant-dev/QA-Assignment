import { apiUrl } from '../helpers/apiUrl';

const USER_KEYS = ['id', 'email', 'username', 'password', 'name', 'address', 'phone'];

describe('API: /users', () => {
  it('GET /users returns the full user list with the documented shape', () => {
    cy.request(apiUrl('/users')).then((response) => {
      expect(response.status).to.eq(200);
      expect(response.body).to.be.an('array').with.length.greaterThan(0);
      response.body.forEach((user: Record<string, unknown>) => {
        expect(user).to.include.keys(USER_KEYS);
        expect(user.name).to.include.keys('firstname', 'lastname');
        expect(user.address).to.include.keys('city', 'street', 'number', 'zipcode', 'geolocation');
      });
    });
  });

  it('GET /users/:id returns a single matching user', () => {
    cy.request(apiUrl('/users/1')).then((response) => {
      expect(response.status).to.eq(200);
      expect(response.body).to.include.keys(USER_KEYS);
      expect(response.body.id).to.eq(1);
    });
  });

  it('EDGE CASE: GET /users/:id for a non-existent id returns 200 with a literal null body (differs from /products, which returns empty)', () => {
    // Documented API inconsistency: /products/:id returns an empty body for a
    // missing id, while /users/:id returns JSON `null`. A client normalizing
    // "not found" handling across resources needs to account for both shapes.
    cy.request({ url: apiUrl('/users/999999'), failOnStatusCode: false }).then((response) => {
      expect(response.status).to.eq(200);
      expect(response.body).to.be.null;
    });
  });

  it('POST /users creates an account and returns an id', () => {
    const newUser = {
      username: `qa_auto_${Date.now()}`,
      email: `qa_auto_${Date.now()}@example.com`,
      password: 'Str0ngP@ss',
      name: { firstname: 'QA', lastname: 'Automation' },
      address: {
        city: 'Testville',
        street: 'Automation St',
        number: 1,
        zipcode: '00000',
        geolocation: { lat: '0', long: '0' },
      },
      phone: '000-000-0000',
    };
    cy.request('POST', apiUrl('/users'), newUser).then((response) => {
      expect(response.status).to.eq(201);
      expect(response.body).to.have.property('id').that.is.a('number');
    });
  });

  it('PUT /users/:id updates and echoes back the modified fields', () => {
    cy.request('PUT', apiUrl('/users/1'), {
      email: 'updated_by_test@example.com',
      username: 'johnd',
      password: 'm38rmF$',
      name: { firstname: 'John', lastname: 'Doe' },
      address: {
        city: 'kilcoole',
        street: 'new road',
        number: 7682,
        zipcode: '12926-3874',
        geolocation: { lat: '-37.3159', long: '81.1496' },
      },
      phone: '1-570-236-7033',
    }).then((response) => {
      expect(response.status).to.eq(200);
      expect(response.body.email).to.eq('updated_by_test@example.com');
    });
  });

  it('DELETE /users/:id returns the deleted user representation', () => {
    cy.request('DELETE', apiUrl('/users/1')).then((response) => {
      expect(response.status).to.eq(200);
      expect(response.body.id).to.eq(1);
    });
  });
});
