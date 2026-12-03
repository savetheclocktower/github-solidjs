import ChangedFileItem from '../../lib/items/changed-file-item';
import WorkdirContextPool from '../../lib/models/workdir-context-pool';
import { PACKAGE_NAME } from '../../lib/package-config';

import { assert, cloneRepository } from '../helpers';
import { itBehavesLikeABasePaneItem } from './shared-pane-item-behavior';
import { lookUpRepository } from './workdir-repository-helper';

// Port changes: items are plain classes that are constructed from their URI
// (no React props), so "passes other props to the container" is gone. Every
// item serializes to the package's one `PaneItem` deserializer, which rebuilds
// it from the URI. The repository lookup is the view's `useWorkdirRepository`.

describe('ChangedFileItem', () => {
  function build(options: { relPath?: string; workingDirectory?: string; stagingStatus?: string } = {}) {
    let { relPath = 'a.txt', workingDirectory = '/dir', stagingStatus = 'unstaged' } = options;
    return new ChangedFileItem(ChangedFileItem.buildURI(relPath, workingDirectory, stagingStatus));
  }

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
      let item = build({ workingDirectory: workdirPath });

      assert.strictEqual(lookUpRepository(pool, item.getWorkingDirectory())(), repository);
    });

    it('passes an absent repository if the working directory is unrecognized', () => {
      let item = build({ workingDirectory: '/nope' });
      assert.isTrue(lookUpRepository(pool, item.getWorkingDirectory())().isAbsent());
    });

    it('finds the repository once its working directory joins the pool', async () => {
      let workdirPath = await cloneRepository();
      let item = build({ workingDirectory: workdirPath });
      let repository = lookUpRepository(pool, item.getWorkingDirectory());
      assert.isTrue(repository().isAbsent());

      let added = pool.add(workdirPath).getRepository();
      assert.strictEqual(repository(), added);
    });
  });

  describe('getTitle()', () => {
    it('renders an unstaged title', () => {
      assert.strictEqual(build({ stagingStatus: 'unstaged' }).getTitle(), 'Unstaged Changes: a.txt');
    });

    it('renders a staged title', () => {
      assert.strictEqual(build({ stagingStatus: 'staged' }).getTitle(), 'Staged Changes: a.txt');
    });
  });

  describe('buildURI', () => {
    it('correctly uri encodes all components', () => {
      let filePathWithSpecialChars = '???.txt';
      let workdirPath = '/???/!!!';
      let uri = ChangedFileItem.buildURI(filePathWithSpecialChars, workdirPath, 'staged');
      assert.include(uri, encodeURIComponent(filePathWithSpecialChars));
      assert.include(uri, encodeURIComponent(workdirPath));
      assert.include(uri, encodeURIComponent('staged'));

      // And decodes them again.
      let item = new ChangedFileItem(uri);
      assert.strictEqual(item.getFilePath(), filePathWithSpecialChars);
      assert.strictEqual(item.getWorkingDirectory(), workdirPath);
    });
  });

  itBehavesLikeABasePaneItem(() => build());

  it('serializes itself so that it can be rebuilt from its URI', () => {
    let item0 = build({ relPath: 'a.txt', workingDirectory: '/dir0', stagingStatus: 'unstaged' });
    assert.deepEqual(item0.serialize(), {
      deserializer: `${PACKAGE_NAME}:PaneItem`,
      uri: ChangedFileItem.buildURI('a.txt', '/dir0', 'unstaged')
    });

    let item1 = build({ relPath: 'b.txt', workingDirectory: '/dir1', stagingStatus: 'staged' });
    let copy = new ChangedFileItem(item1.serialize().uri);
    assert.strictEqual(copy.getFilePath(), 'b.txt');
    assert.strictEqual(copy.getWorkingDirectory(), '/dir1');
    assert.strictEqual(copy.getStagingStatus(), 'staged');
  });

  it('has some item-level accessors', () => {
    let item = build({ relPath: 'a.txt', workingDirectory: '/dir', stagingStatus: 'unstaged' });
    assert.strictEqual(item.getStagingStatus(), 'unstaged');
    assert.strictEqual(item.getFilePath(), 'a.txt');
    assert.strictEqual(item.getWorkingDirectory(), '/dir');
    assert.isTrue(item.isFilePatchItem());
  });

  describe('autoClose()', () => {
    let outside: HTMLButtonElement;
    let item: ChangedFileItem;

    beforeEach(() => {
      outside = document.createElement('button');
      outside.textContent = 'outside';
      jasmine.attachToDOM(outside);
      item = build();
      jasmine.attachToDOM(item.getElement());
    });

    it('closes the item and returns focus to where it came from', () => {
      outside.focus();
      item.getElement().focus();
      assert.strictEqual(document.activeElement, item.getElement());

      item.autoClose();
      assert.isTrue(item.isDestroyed());
      assert.strictEqual(document.activeElement, outside);
    });

    it('leaves focus alone if it was elsewhere', () => {
      outside.focus();
      item.getElement().focus();
      let elsewhere = document.createElement('input');
      jasmine.attachToDOM(elsewhere);
      elsewhere.focus();

      item.autoClose();
      assert.isTrue(item.isDestroyed());
      assert.strictEqual(document.activeElement, elsewhere);
    });
  });
});
