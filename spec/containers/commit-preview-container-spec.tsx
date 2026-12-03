import { TextEditor } from 'atom';
import fs from 'fs-extra';
import path from 'path';
import { ComponentProps } from 'solid-js';

import CommitPreviewContainer from '../../lib/containers/commit-preview-container';
import MultiFilePatch from '../../lib/models/patch/multi-file-patch';
import { DEFERRED, EXPANDED } from '../../lib/models/patch/patch';
import Repository from '../../lib/models/repository';
import { configKey } from '../../lib/package-config';

import { assert, buildRepository, cloneRepository, sizeDiffViews, waitForCondition } from '../helpers';
import { renderWithPulsar } from '../render';

type Props = ComponentProps<typeof CommitPreviewContainer>;

// Port changes: the original read the patch from `CommitPreviewController`'s
// props; these capture each patch the container loads by wrapping
// `repository.getStagedChangesPatch`.

describe('CommitPreviewContainer', () => {
  let repository: Repository;
  let workdirPath: string;

  sizeDiffViews();

  beforeEach(async () => {
    jasmine.useRealClock();
    workdirPath = await cloneRepository();
    repository = await buildRepository(workdirPath);
  });

  /** Records each staged-changes patch `repo` produces. */
  function capturePatches(repo: Repository) {
    let patches: MultiFilePatch[] = [];
    let original = repo.getStagedChangesPatch.bind(repo);
    spyOn(repo, 'getStagedChangesPatch').andCallFake((async (...args: Parameters<typeof original>) => {
      let patch = await original(...args);
      patches.push(patch);
      return patch;
    }) as never);
    let nextPatch = async () => {
      let count = patches.length;
      await waitForCondition(() => patches.length > count, 'a new patch');
      return patches[patches.length - 1];
    };
    return { patches, nextPatch };
  }

  function build(overrides: Partial<Props> = {}) {
    let editor: TextEditor | undefined;
    let props = {
      repository,
      workingDirectory: workdirPath,
      itemType: 'CommitPreviewItem',
      workdirContextPool: null as never,
      destroy: () => {},
      discardLines: () => {},
      undoLastDiscard: () => {},
      surfaceToCommitPreviewButton: () => {},
      ...overrides,
      refEditor: (e: TextEditor) => (editor = e)
    } as Props;
    let result = renderWithPulsar(() => <CommitPreviewContainer {...props} />);
    Object.assign(result.container.style, { height: '800px', width: '800px', display: 'flex' });
    let find = (selector: string) => result.container.querySelector<HTMLElement>(selector);
    return { ...result, find, editor: () => editor };
  }

  async function stage(files: Record<string, string>) {
    for (let [name, text] of Object.entries(files)) {
      await fs.writeFile(path.join(workdirPath, name), text, { encoding: 'utf8' });
    }
    await repository.stageFiles(Object.keys(files));
  }

  it('renders a loading spinner while the repository is loading', async () => {
    // `buildRepository` waits for loading to finish; this one hasn't yet.
    let loading = new Repository(workdirPath);
    try {
      assert.isTrue(loading.isLoading());
      let { find } = build({ repository: loading });
      assert.isNotNull(find('.github-Loader'));
    } finally {
      await loading.getLoadPromise();
      loading.destroy();
    }
  });

  it('renders a loading spinner while the patch is being loaded', async () => {
    let patchPromise = repository.getStagedChangesPatch();
    let resolvePatch!: (value: unknown) => void;
    spyOn(repository, 'getStagedChangesPatch').andReturn(
      new Promise((resolve) => (resolvePatch = resolve)) as never
    );

    let { find } = build();
    assert.isNotNull(find('.github-Loader'));

    resolvePatch(patchPromise);
    await waitForCondition(() => !find('.github-Loader'), 'the loading spinner to go away');
  });

  it('renders the staged changes once the patch is loaded', async () => {
    await stage({ 'a.txt': 'staged change\n' });
    let { editor } = build();
    await waitForCondition(() => !!editor(), 'the patch editor');
    assert.include(editor()!.getText(), 'staged change');
  });

  it('updates when the staged changes change', async () => {
    let { nextPatch } = capturePatches(repository);
    let { editor } = build();
    await nextPatch();

    await stage({ 'a.txt': 'newly staged\n' });
    await waitForCondition(
      () => !!editor() && editor()!.getText().includes('newly staged'),
      'the newly staged change to show'
    );
  });

  it('remembers previously expanded large patches', async () => {
    await stage({ 'file-0.txt': '0\n1\n2\n3\n4\n5\n', 'file-1.txt': '0\n1\n2\n' });

    let { nextPatch } = capturePatches(repository);
    build({ largeDiffThreshold: 3 });
    let before = await nextPatch();
    assert.strictEqual(before.getFilePatches()[0].getRenderStatus(), DEFERRED);
    assert.strictEqual(before.getFilePatches()[1].getRenderStatus(), EXPANDED);

    before.expandFilePatch(before.getFilePatches()[0]);
    repository.refresh();

    let after = await nextPatch();
    assert.notStrictEqual(after, before);
    assert.strictEqual(after.getFilePatches()[0].getRenderStatus(), EXPANDED);
    assert.strictEqual(after.getFilePatches()[1].getRenderStatus(), EXPANDED);
  });

  it('disposes its FilePatch subscriptions on unmount', async () => {
    await stage({ 'a.txt': 'staged change\n' });
    let { nextPatch } = capturePatches(repository);
    let { unmount } = build();
    let [fp] = (await nextPatch()).getFilePatches();
    // Not in event-kit's type definitions.
    let listeners = () => (fp.emitter as any).listenerCountForEventName('change-render-status');
    await waitForCondition(() => listeners() > 0, 'a render-status subscription');

    // The container and the views below it all subscribe; none should leak.
    unmount();
    assert.strictEqual(listeners(), 0);
  });

  describe('closing itself when empty', () => {
    let autoClose: jasmine.Spy;
    let wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

    beforeEach(() => {
      atom.config.set(configKey('closeEmptyChangeItems'), true);
      autoClose = jasmine.createSpy('autoClose');
    });

    it('closes once nothing is staged', async () => {
      await stage({ 'a.txt': 'changed\n' });
      let { nextPatch } = capturePatches(repository);
      build({ autoClose, autoCloseDelay: 50 });
      assert.isTrue((await nextPatch()).anyPresent());

      await repository.unstageFiles(['a.txt']);
      await waitForCondition(() => autoClose.wasCalled, 'the item to close');
    });

    it('stays open when nothing was staged from the start', async () => {
      let { nextPatch } = capturePatches(repository);
      build({ autoClose, autoCloseDelay: 50 });
      assert.isFalse((await nextPatch()).anyPresent());
      await wait(200);
      assert.isFalse(autoClose.wasCalled);
    });
  });
});
