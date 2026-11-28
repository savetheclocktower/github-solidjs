import CommitDetailItem from '../../lib/items/commit-detail-item';
import WorkdirContextPool from '../../lib/models/workdir-context-pool';
import { PACKAGE_NAME } from '../../lib/package-config';

import { assert, cloneRepository } from '../helpers';
import { itBehavesLikeABasePaneItem } from './shared-pane-item-behavior';
import { lookUpRepository } from './workdir-repository-helper';

// Port changes: see the ChangedFileItem spec. The two "initial focus" cases
// (including `preventFocus`) are covered by the FilePatchPaneItem spec.

describe('CommitDetailItem', () => {
  let build = (workdir = '/dir', sha = '420') => new CommitDetailItem(CommitDetailItem.buildURI(workdir, sha));

  it('constructs and opens the correct URI', async () => {
    jasmine.useRealClock();
    let sub = atom.workspace.addOpener((uri) =>
      CommitDetailItem.matches(uri) ? (new CommitDetailItem(uri) as never) : undefined
    );
    let item = await atom.workspace.open(CommitDetailItem.buildURI('/dir', '420'));
    assert.isTrue(item instanceof CommitDetailItem);
    assert.strictEqual(
      (item as CommitDetailItem).getURI(),
      'atomx-github-solidjs://commit-detail?workdir=%2Fdir&sha=420'
    );
    sub.dispose();
  });

  it('serializes itself so that it can be rebuilt from its URI', () => {
    let item = build('/dir0', '420');
    assert.deepEqual(item.serialize(), {
      deserializer: `${PACKAGE_NAME}:PaneItem`,
      uri: 'atomx-github-solidjs://commit-detail?workdir=%2Fdir0&sha=420'
    });
    let copy = new CommitDetailItem(item.serialize().uri);
    assert.strictEqual(copy.getWorkingDirectory(), '/dir0');
    assert.strictEqual(copy.getSha(), '420');
  });

  describe('finding its repository', () => {
    let pool: WorkdirContextPool;

    beforeEach(() => {
      jasmine.useRealClock();
      pool = new WorkdirContextPool({ window, workspace: atom.workspace });
    });

    afterEach(() => pool.clear());

    it('locates the repository from the context pool', async () => {
      let workdirPath = await cloneRepository();
      let repository = pool.add(workdirPath).getRepository();
      assert.strictEqual(lookUpRepository(pool, build(workdirPath).getWorkingDirectory())(), repository);
    });

    it('passes an absent repository if the working directory is unrecognized', () => {
      assert.isTrue(lookUpRepository(pool, build('/nope').getWorkingDirectory())().isAbsent());
    });
  });

  it('returns a fixed title and icon', () => {
    let item = build('/dir', '1337');
    assert.strictEqual(item.getTitle(), 'Commit: 1337');
    assert.strictEqual(item.getIconName(), 'git-commit');
  });

  itBehavesLikeABasePaneItem(() => build());

  it('has an item-level accessor for the current working directory & sha', () => {
    let item = build('/dir7', '420');
    assert.strictEqual(item.getWorkingDirectory(), '/dir7');
    assert.strictEqual(item.getSha(), '420');
  });
});
