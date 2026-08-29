/**
 * Data-driven test matrix for POST /auth/login (https://fakestoreapi.com/docs).
 * Every expected status/message below was verified against the live API before
 * being encoded here — nothing in this file is guessed.
 *
 * A known real account from the API's seed data is used for the "valid" cases:
 * username "mor_2314", password "83r5^_".
 */

export const INCORRECT_MSG = 'username or password is incorrect';
export const NOT_PROVIDED_MSG = 'username and password are not provided in JSON format';

export interface LoginDdtCase {
  id: string;
  description: string;
  body: Record<string, unknown>;
  expectedStatus: number;
  expectedMessageContains?: string;
  expectToken?: boolean;
}

export const loginDdtCases: LoginDdtCase[] = [
  {
    id: 'TC-01',
    description: 'valid username + valid password succeeds and returns a token',
    body: { username: 'mor_2314', password: '83r5^_' },
    expectedStatus: 201,
    expectToken: true,
  },
  {
    id: 'TC-02',
    description: 'valid username + wrong password is rejected',
    body: { username: 'mor_2314', password: 'wrong_password' },
    expectedStatus: 401,
    expectedMessageContains: INCORRECT_MSG,
  },
  {
    id: 'TC-03',
    description: 'unregistered username + a real password is rejected',
    body: { username: 'nonexistent_user_xyz', password: '83r5^_' },
    expectedStatus: 401,
    expectedMessageContains: INCORRECT_MSG,
  },
  {
    id: 'TC-04',
    description: 'wrong username + wrong password is rejected',
    body: { username: 'nonexistent_user_xyz', password: 'wrong_password' },
    expectedStatus: 401,
    expectedMessageContains: INCORRECT_MSG,
  },
  {
    id: 'TC-05',
    description: 'username field entirely omitted is a 400, not a 401',
    body: { password: '83r5^_' },
    expectedStatus: 400,
    expectedMessageContains: NOT_PROVIDED_MSG,
  },
  {
    id: 'TC-06',
    description: 'password field entirely omitted is a 400, not a 401',
    body: { username: 'mor_2314' },
    expectedStatus: 400,
    expectedMessageContains: NOT_PROVIDED_MSG,
  },
  {
    id: 'TC-07',
    description: 'empty JSON object body is a 400',
    body: {},
    expectedStatus: 400,
    expectedMessageContains: NOT_PROVIDED_MSG,
  },
  {
    id: 'TC-08',
    description: 'empty-string username is treated the same as a missing field',
    body: { username: '', password: '83r5^_' },
    expectedStatus: 400,
    expectedMessageContains: NOT_PROVIDED_MSG,
  },
  {
    id: 'TC-09',
    description: 'empty-string password is treated the same as a missing field',
    body: { username: 'mor_2314', password: '' },
    expectedStatus: 400,
    expectedMessageContains: NOT_PROVIDED_MSG,
  },
  {
    id: 'TC-10',
    description: 'explicit null username is treated the same as a missing field',
    body: { username: null, password: '83r5^_' },
    expectedStatus: 400,
    expectedMessageContains: NOT_PROVIDED_MSG,
  },
  {
    id: 'TC-11',
    description: 'explicit null password is treated the same as a missing field',
    body: { username: 'mor_2314', password: null },
    expectedStatus: 400,
    expectedMessageContains: NOT_PROVIDED_MSG,
  },
  {
    id: 'TC-12',
    description: 'leading/trailing whitespace on a valid username is NOT trimmed (fails auth)',
    body: { username: '  mor_2314  ', password: '83r5^_' },
    expectedStatus: 401,
    expectedMessageContains: INCORRECT_MSG,
  },
  {
    id: 'TC-13',
    description: 'username comparison is case-sensitive',
    body: { username: 'MOR_2314', password: '83r5^_' },
    expectedStatus: 401,
    expectedMessageContains: INCORRECT_MSG,
  },
  {
    id: 'TC-14',
    description: "a classic SQL-injection payload in username is rejected safely, not exploited",
    body: { username: "' OR '1'='1", password: 'anything' },
    expectedStatus: 401,
    expectedMessageContains: INCORRECT_MSG,
  },
  {
    id: 'TC-15',
    description: 'a numeric-typed username is handled without a server error',
    body: { username: 12345, password: '83r5^_' },
    expectedStatus: 401,
    expectedMessageContains: INCORRECT_MSG,
  },
  {
    id: 'TC-16',
    description: 'a numeric-typed password is handled without a server error',
    body: { username: 'mor_2314', password: 12345 },
    expectedStatus: 401,
    expectedMessageContains: INCORRECT_MSG,
  },
  {
    id: 'TC-17',
    description: 'an array-typed password is handled without a server error',
    body: { username: 'mor_2314', password: ['a', 'b'] },
    expectedStatus: 401,
    expectedMessageContains: INCORRECT_MSG,
  },
  {
    id: 'TC-18',
    description: 'unexpected extra fields in the payload are ignored, valid login still succeeds',
    body: { username: 'mor_2314', password: '83r5^_', remember: true, deviceId: 'abc-123' },
    expectedStatus: 201,
    expectToken: true,
  },
  {
    id: 'TC-19',
    description: 'a very long (2000-char) username is rejected gracefully, no 500 / crash',
    body: { username: 'a'.repeat(2000), password: 'x' },
    expectedStatus: 401,
    expectedMessageContains: INCORRECT_MSG,
  },
];
