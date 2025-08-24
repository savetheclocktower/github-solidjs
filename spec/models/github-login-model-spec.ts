import GithubLoginModel, {
  LoginStrategy
} from '../../lib/models/github-login-model';
import {
  INSUFFICIENT,
  InMemoryStrategy,
  KeytarStrategy,
  SecurityBinaryStrategy,
  UNAUTHENTICATED,
  UNAUTHORIZED
} from '../../lib/shared/keytar-strategy';
import { assert } from '../helpers';

interface LoginStrategyConstructor {
  new (...args: unknown[]): LoginStrategy;
  isValid(): boolean | Promise<boolean>;
}

const STRATEGIES: (LoginStrategyConstructor | null)[] = [
  null,
  KeytarStrategy,
  SecurityBinaryStrategy,
  InMemoryStrategy
];

describe('GithubLoginModel', () => {
  STRATEGIES.forEach(function (Strategy) {
    describe((Strategy && Strategy.name) || 'default strategy', () => {
      it('manages passwords', async () => {
        if (!Strategy || (await Strategy.isValid())) {
          const loginModel = new GithubLoginModel(Strategy);
          let callback = jasmine.createSpy('spy');
          loginModel.onDidUpdate(callback);
          const TOKEN = 'TOKEN';

          await loginModel.setToken('test-account', TOKEN);
          // @ts-ignore
          assert.equal(callback.callCount, 1);
          assert.equal(await loginModel.getToken('test-account'), TOKEN);
          await loginModel.removeToken('test-account');
          assert.equal(
            await loginModel.getToken('test-account'),
            UNAUTHENTICATED
          );
        } else {
          // eslint-disable-next-line no-console
          console.warn(
            `Skipping tests for ${Strategy.name} as they are not supported on this platform (or maybe your Atom is unsigned?)`
          );
        }
      });
    });
  });

  describe('required OAuth scopes', () => {
    let loginModel: GithubLoginModel;

    beforeEach(async () => {
      loginModel = new GithubLoginModel(InMemoryStrategy);
      await loginModel.setToken('https://api.github.com', '1234');
    });

    it('returns INSUFFICIENT if scopes are present', async () => {
      // @ts-ignore
      spyOn(loginModel, 'getScopes').andReturn(
        Promise.resolve(['repo', 'read:org'])
      );

      assert.strictEqual(
        await loginModel.getToken('https://api.github.com'),
        INSUFFICIENT
      );
    });

    it('returns the token if at least the required scopes are present', async () => {
      // @ts-ignore
      spyOn(loginModel, 'getScopes').andReturn(
        Promise.resolve(['repo', 'read:org', 'user:email', 'extra'])
      );

      assert.strictEqual(
        await loginModel.getToken('https://api.github.com'),
        '1234'
      );
    });

    it('caches checked tokens', async () => {
      spyOn(loginModel, 'getScopes').andReturn(
        Promise.resolve(['repo', 'read:org', 'user:email', 'extra'])
      );

      assert.strictEqual(
        await loginModel.getToken('https://api.github.com'),
        '1234'
      );
      assert.strictEqual(loginModel.getScopes.callCount, 1);

      assert.strictEqual(
        await loginModel.getToken('https://api.github.com'),
        '1234'
      );
      assert.strictEqual(loginModel.getScopes.callCount, 1);
    });

    it('caches tokens that failed to authenticate correctly', async () => {
      spyOn(loginModel, 'getScopes').andReturn(Promise.resolve(UNAUTHORIZED));

      assert.strictEqual(
        await loginModel.getToken('https://api.github.com'),
        UNAUTHENTICATED
      );
      assert.strictEqual(loginModel.getScopes.callCount, 1);

      assert.strictEqual(
        await loginModel.getToken('https://api.github.com'),
        UNAUTHENTICATED
      );
      assert.strictEqual(loginModel.getScopes.callCount, 1);
    });

    it('caches tokens that had insufficient scopes', async () => {
      spyOn(loginModel, 'getScopes').andReturn(
        Promise.resolve(['repo', 'read:org'])
      );

      assert.strictEqual(
        await loginModel.getToken('https://api.github.com'),
        INSUFFICIENT
      );
      assert.strictEqual(loginModel.getScopes.callCount, 1);

      assert.strictEqual(
        await loginModel.getToken('https://api.github.com'),
        INSUFFICIENT
      );
      assert.strictEqual(loginModel.getScopes.callCount, 1);
    });

    it('detects and reports network errors', async () => {
      const e = new Error('You unplugged your ethernet cable');
      spyOn(loginModel, 'getScopes').andCallFake(() => {
        throw e;
      });
      assert.strictEqual(
        await loginModel.getToken('https://api.github.com'),
        e
      );
    });

    it('does not cache network errors', async () => {
      const e = new Error('You unplugged your ethernet cable');
      spyOn(loginModel, 'getScopes').andCallFake(() => {
        throw e;
      });

      assert.strictEqual(
        await loginModel.getToken('https://api.github.com'),
        e
      );
      assert.strictEqual(loginModel.getScopes.callCount, 1);

      assert.strictEqual(
        await loginModel.getToken('https://api.github.com'),
        e
      );
      assert.strictEqual(loginModel.getScopes.callCount, 2);
    });
  });
});
