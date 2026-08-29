/**
 * cy.request() ignores Cypress's `baseUrl` unless a path is relative, and this
 * project's `baseUrl` points at the saucedemo UI target — so every API spec
 * builds its URL explicitly against this constant instead of relying on a
 * (wrong) implicit base.
 */
const API_BASE_URL = 'https://fakestoreapi.com';

export const apiUrl = (path: string): string => `${API_BASE_URL}${path}`;
