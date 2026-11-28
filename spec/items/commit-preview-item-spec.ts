import CommitPreviewItem from '../../lib/items/commit-preview-item';
import WorkdirContextPool from '../../lib/models/workdir-context-pool';
import { PACKAGE_NAME } from '../../lib/package-config';

import { assert, cloneRepository } from '../helpers';
import { itBehavesLikeABasePaneItem } from './shared-pane-item-behavior';
import { lookUpRepository } from './workdir-repository-helper';

// Port changes: see the ChangedFileItem spec. The two `focus()` cases are
// covered by the FilePatchPaneItem spec.

describe('CommitPreviewItem', () => {
  let build = (workdir = '/dir') => new CommitPreviewItem(CommitPreviewItem.buildURI(workdir));

  it('constructs and opens the correct URI', async () => {
    jasmine.useRealClock();
    let sub = atom.workspace.addOpener((uri) =>
      CommitPreviewItem.matches(uri) ? (new CommitPreviewItem(uri) as never) : undefined
    );
    let item = await atom.workspace.open(CommitPreviewItem.buildURI('/dir'));
    assert.isTrue(item instanceof CommitPreviewItem);
    assert.strictEqual((item as CommitPreviewItem).getURI(), 'atomx-github-solidjs://commit-preview?workdir=%2Fdir');
    sub.dispose();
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
    let item = build();
    assert.strictEqual(item.getTitle(), 'Staged Changes');
    assert.strictEqual(item.getIconName(), 'tasklist');
  });

  itBehavesLikeABasePaneItem(() => build());

  it('serializes itself so that it can be rebuilt from its URI', () => {
    let item = build('/dir0');
    assert.deepEqual(item.serialize(), {
      deserializer: `${PACKAGE_NAME}:PaneItem`,
      uri: 'atomx-github-solidjs://commit-preview?workdir=%2Fdir0'
    });
    assert.strictEqual(new CommitPreviewItem(item.serialize().uri).getWorkingDirectory(), '/dir0');
  });

  it('has an item-level accessor for the current working directory', () => {
    assert.strictEqual(build('/dir7').getWorkingDirectory(), '/dir7');
  });
});
