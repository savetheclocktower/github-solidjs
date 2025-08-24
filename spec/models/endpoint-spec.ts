import { Endpoint, getEndpoint } from '../../lib/models/endpoint';
import { assert } from '../helpers';

describe('Endpoint', () => {
  describe('on dotcom', () => {
    let dotcom: Endpoint;
    console.log('ON DOTCOM!');

    beforeEach(() => {
      dotcom = getEndpoint('github.com');
    });

    it('identifies the GraphQL resource URI', () => {
      assert.strictEqual(
        dotcom.getGraphQLRoot(),
        'https://api.github.com/graphql'
      );
    });

    it('identifies the REST base resource URI', () => {
      assert.strictEqual(dotcom.getRestRoot(), 'https://api.github.com');
      assert.strictEqual(dotcom.getRestURI(), 'https://api.github.com');
    });

    it('joins additional path segments to a REST URI', () => {
      assert.strictEqual(
        dotcom.getRestURI('sub', 're?source'),
        'https://api.github.com/sub/re%3Fsource'
      );
    });

    it('accesses the hostname', () => {
      assert.strictEqual(dotcom.getHost(), 'github.com');
    });

    it('accesses a login model account', () => {
      assert.strictEqual(dotcom.getLoginAccount(), 'https://api.github.com');
    });
  });

  describe('an enterprise instance', () => {
    let enterprise: Endpoint;

    beforeEach(() => {
      enterprise = getEndpoint('github.horse');
    });

    it('identifies the GraphQL resource URI', () => {
      assert.strictEqual(
        enterprise.getGraphQLRoot(),
        'https://github.horse/api/v3/graphql'
      );
    });

    it('identifies the REST base resource URI', () => {
      assert.strictEqual(
        enterprise.getRestRoot(),
        'https://github.horse/api/v3'
      );
      assert.strictEqual(
        enterprise.getRestURI(),
        'https://github.horse/api/v3'
      );
    });

    it('joins additional path segments to the REST URI', () => {
      assert.strictEqual(
        enterprise.getRestURI('sub', 're?source'),
        'https://github.horse/api/v3/sub/re%3Fsource'
      );
    });

    it('accesses the hostname', () => {
      assert.strictEqual(enterprise.getHost(), 'github.horse');
    });

    it('accesses a login model key', () => {
      assert.strictEqual(enterprise.getLoginAccount(), 'https://github.horse');
    });
  });
});
