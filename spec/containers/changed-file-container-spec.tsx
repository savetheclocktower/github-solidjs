import { TextEditor } from 'atom';
import fs from 'fs-extra';
import path from 'path';
import { ComponentProps } from 'solid-js';

import ChangedFileContainer from '../../lib/containers/changed-file-container';
import MultiFilePatch from '../../lib/models/patch/multi-file-patch';
import { DEFERRED, EXPANDED } from '../../lib/models/patch/patch';
import Repository from '../../lib/models/repository';

import { assert, buildRepository, cloneRepository, sizeDiffViews, waitForCondition } from '../helpers';
import { renderWithPulsar } from '../render';

type Props = ComponentProps<typeof ChangedFileContainer>;

// Port changes: the original read the patch from `ChangedFileController`'s
// props; these get each loaded patch from `onDidLoadPatch` instead. Dropped:
// "passes unrecognized props to the FilePatchView" (the props are typed now).

describe('ChangedFileContainer', () => {
  let repository: Repository;
  let workdirPath: string;

  sizeDiffViews();

  beforeEach(async () => {
    jasmine.useRealClock();
    workdirPath = await cloneRepository();
    repository = await buildRepository(workdirPath);

    // a.txt: unstaged changes
    await fs.writeFile(path.join(workdirPath, 'a.txt'), '0\n1\n2\n3\n4\n5\n');

    // b.txt: staged changes
    await fs.writeFile(path.join(workdirPath, 'b.txt'), 'changed\n');
    await repository.stageFiles(['b.txt']);

    // c.txt: untouched
  });

  function build(overrides: Partial<Props> = {}) {
    let editor: TextEditor | undefined;
    let patches: MultiFilePatch[] = [];
    let props = {
      repository,
      workingDirectory: workdirPath,
      stagingStatus: 'unstaged',
      relPath: 'a.txt',
      itemType: 'ChangedFileItem',
      workdirContextPool: null as never,
      discardLines: () => {},
      undoLastDiscard: () => {},
      surfaceFileAtPath: () => {},
      destroy: () => {},
      ...overrides,
      refEditor: (e: TextEditor) => (editor = e),
      onDidLoadPatch: (patch: MultiFilePatch) => patches.push(patch)
    } as Props;
    let result = renderWithPulsar(() => <ChangedFileContainer {...props} />);
    Object.assign(result.container.style, { height: '800px', width: '800px', display: 'flex' });
    let find = (selector: string) => result.container.querySelector<HTMLElement>(selector);
    let latest = () => patches[patches.length - 1];
    let nextPatch = async () => {
      let count = patches.length;
      await waitForCondition(() => patches.length > count, 'a new patch');
      return latest();
    };
    return { ...result, find, editor: () => editor, patches, latest, nextPatch };
  }

  it('renders a loading spinner before file patch data arrives', () => {
    let { find } = build();
    assert.isNotNull(find('.github-Loader'));
  });

  it('renders the unstaged changes to a file', async () => {
    let { find, editor } = build();
    await waitForCondition(() => !!editor(), 'the patch editor');
    assert.include(editor()!.getText(), '5');
    assert.isNull(find('.github-Loader'));
  });

  it('renders the staged changes to a file', async () => {
    let { editor } = build({ relPath: 'b.txt', stagingStatus: 'staged' });
    await waitForCondition(() => !!editor(), 'the patch editor');
    assert.include(editor()!.getText(), 'changed');
  });

  it('reports each patch as it loads', async () => {
    let { nextPatch } = build();
    let patch = await nextPatch();
    assert.strictEqual(patch.getFilePatches()[0].getPath(), 'a.txt');
  });

  it('uses a consistent TextBuffer', async () => {
    let { nextPatch } = build();
    let before = await nextPatch();

    await fs.writeFile(path.join(workdirPath, 'a.txt'), 'changed\nagain\n');
    repository.refresh();

    let after = await nextPatch();
    assert.notStrictEqual(after, before);
    assert.strictEqual(after.getBuffer(), before.getBuffer());
  });

  it('remembers previously expanded large FilePatches', async () => {
    let { nextPatch } = build({ largeDiffThreshold: 2 });
    let before = await nextPatch();
    let fp = before.getFilePatches()[0];
    assert.strictEqual(fp.getRenderStatus(), DEFERRED);
    before.expandFilePatch(fp);
    assert.strictEqual(fp.getRenderStatus(), EXPANDED);

    repository.refresh();
    let after = await nextPatch();
    assert.notStrictEqual(after, before);
    assert.strictEqual(after.getFilePatches()[0].getRenderStatus(), EXPANDED);
  });

  it('disposes its FilePatch subscription on unmount', async () => {
    let { nextPatch, unmount } = build();
    let [fp] = (await nextPatch()).getFilePatches();
    // Not in event-kit's type definitions.
    let listeners = () => (fp.emitter as any).listenerCountForEventName('change-render-status');
    assert.isTrue(listeners() > 0);

    // The container and the views below it all subscribe; none should leak.
    unmount();
    assert.strictEqual(listeners(), 0);
  });
});
