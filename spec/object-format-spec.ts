import CompositeGitStrategy from '../lib/composite-git-strategy';
import { getDefaultObjectFormat } from '../lib/object-format';

import { assert } from './helpers';

describe('getDefaultObjectFormat', () => {
  let savedEnv: string | undefined;

  // Stands in for git, so the machine's own config doesn't matter.
  function stubConfig(getConfig: () => Promise<string | null>) {
    return spyOn(CompositeGitStrategy, 'create').andReturn({ getConfig } as never);
  }

  beforeEach(() => {
    savedEnv = process.env.GIT_DEFAULT_HASH;
    delete process.env.GIT_DEFAULT_HASH;
  });

  afterEach(() => {
    if (savedEnv === undefined) delete process.env.GIT_DEFAULT_HASH;
    else process.env.GIT_DEFAULT_HASH = savedEnv;
  });

  it('prefers GIT_DEFAULT_HASH over the config setting, as git does', async () => {
    process.env.GIT_DEFAULT_HASH = 'sha256';
    let create = stubConfig(async () => 'sha1');

    assert.strictEqual(await getDefaultObjectFormat(), 'sha256');
    assert.isFalse(create.wasCalled);
  });

  it('uses init.defaultObjectFormat when GIT_DEFAULT_HASH is unset or unrecognized', async () => {
    process.env.GIT_DEFAULT_HASH = 'md5';
    stubConfig(async () => 'sha256');

    assert.strictEqual(await getDefaultObjectFormat(), 'sha256');
  });

  it('falls back to SHA-1 when nothing is configured', async () => {
    stubConfig(async () => null);

    assert.strictEqual(await getDefaultObjectFormat(), 'sha1');
  });

  it('falls back to SHA-1 when the config cannot be read', async () => {
    stubConfig(async () => {
      throw new Error('no git');
    });

    assert.strictEqual(await getDefaultObjectFormat(), 'sha1');
  });
});
