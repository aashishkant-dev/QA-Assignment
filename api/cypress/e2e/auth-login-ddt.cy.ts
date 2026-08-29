import { loginDdtCases } from '../data/loginDdtCases';
import { apiUrl } from '../helpers/apiUrl';

/**
 * Data-driven tests for POST /auth/login. See ../data/loginDdtCases.ts for the
 * dataset itself and the rationale behind each scenario.
 */
describe('API: POST /auth/login (data-driven)', () => {
  loginDdtCases.forEach((testCase) => {
    it(`${testCase.id}: ${testCase.description}`, () => {
      cy.request({
        method: 'POST',
        url: apiUrl('/auth/login'),
        body: testCase.body,
        failOnStatusCode: false,
      }).then((response) => {
        expect(response.status, 'HTTP status').to.eq(testCase.expectedStatus);

        if (testCase.expectToken) {
          expect(response.body).to.have.property('token').that.is.a('string').and.not.empty;
          // fakestoreapi issues a 3-part JWT (header.payload.signature)
          expect(response.body.token.split('.')).to.have.length(3);
        }

        if (testCase.expectedMessageContains) {
          expect(response.body).to.be.a('string');
          expect(response.body).to.contain(testCase.expectedMessageContains);
        }
      });
    });
  });
});

describe('API: POST /auth/login (structural edge cases outside the DDT matrix)', () => {
  it('a malformed JSON body is rejected with 400 rather than crashing the server', () => {
    cy.request({
      method: 'POST',
      url: apiUrl('/auth/login'),
      headers: { 'Content-Type': 'application/json' },
      body: '{"username": "mor_2314", "password": ', // truncated/invalid JSON
      failOnStatusCode: false,
    }).then((response) => {
      expect(response.status).to.eq(400);
    });
  });

  it('FINDING: the malformed-JSON error response is an HTML page, not JSON, unlike every other error path', () => {
    // This is a genuine API consistency defect worth flagging: a client that only
    // parses JSON error bodies (as it reasonably would for a JSON API) will fail
    // to read this particular error, even though the status code is correct.
    cy.request({
      method: 'POST',
      url: apiUrl('/auth/login'),
      headers: { 'Content-Type': 'application/json' },
      body: '{"username": "mor_2314", "password": ',
      failOnStatusCode: false,
    }).then((response) => {
      expect(response.status).to.eq(400);
      expect(response.headers['content-type'], 'content-type of the error body').to.not.contain('application/json');
    });
  });

  it('GET on /auth/login (wrong HTTP method) returns 404, not 405, and is not treated as a login attempt', () => {
    cy.request({
      method: 'GET',
      url: apiUrl('/auth/login'),
      failOnStatusCode: false,
    }).then((response) => {
      expect(response.status).to.eq(404);
    });
  });

  it('a non-JSON Content-Type still resolves to the same "not provided" 400, rather than 500', () => {
    cy.request({
      method: 'POST',
      url: apiUrl('/auth/login'),
      headers: { 'Content-Type': 'text/plain' },
      body: JSON.stringify({ username: 'mor_2314', password: '83r5^_' }),
      failOnStatusCode: false,
    }).then((response) => {
      expect(response.status).to.eq(400);
    });
  });
});
