import { Disposable } from 'atom';
import fs from 'fs-extra';
import path from 'path';
import { ComponentProps } from 'solid-js';

import ChangedFileController from '../../lib/controllers/changed-file-controller';
import MultiFilePatch from '../../lib/models/patch/multi-file-patch';
import Repository from '../../lib/models/repository';
import { commandName } from '../../lib/package-config';

import { assert, buildRepository, cloneRepository, sizeDiffViews } from '../helpers';
import { renderWithPulsar } from '../render';

type Props = ComponentProps<typeof ChangedFileController>;

// Port changes: the original called the MultiFilePatchController's `surface`
// prop; this dispatches the view's surface command. Dropped: "passes
// unrecognized props" (the props are typed now). Added: nothing renders until
// the patch exists.

describe('ChangedFileController', () => {
  let repository: Repository;
  let workdirPath: string;
  let multiFilePatch: MultiFilePatch;

  sizeDiffViews();

  beforeEach(async () => {
    jasmine.useRealClock();
    workdirPath = await cloneRepository('three-files');
    repository = await buildRepository(workdirPath);
    await fs.writeFile(path.join(workdirPath, 'a.txt'), 'changed\n');
    multiFilePatch = await repository.getFilePatchForPath('a.txt');
  });

  function build(overrides: Partial<Props> = {}) {
    let surfaceFileAtPath = jasmine.createSpy('surfaceFileAtPath');
    let props = {
      repository,
      workingDirectory: workdirPath,
      stagingStatus: 'unstaged',
      relPath: 'a.txt',
      itemType: 'ChangedFileItem',
      workdirContextPool: null as never,
      discardLines: () => {},
      undoLastDiscard: () => {},
      destroy: () => {},
      multiFilePatch,
      onWillUpdatePatch: () => new Disposable(),
      onDidUpdatePatch: () => new Disposable(),
      surfaceFileAtPath,
      ...overrides
    } as Props;
    let result = renderWithPulsar(() => <ChangedFileController {...props} />);
    Object.assign(result.container.style, { height: '800px', width: '800px', display: 'flex' });
    let root = () => result.container.querySelector<HTMLElement>('.github-FilePatchView');
    return { ...result, root, surfaceFileAtPath };
  }

  it('renders the patch in a MultiFilePatchController', () => {
    let { root } = build();
    assert.isNotNull(root());
    assert.include(root()!.textContent!, 'a.txt');
  });

  it('renders nothing until the patch exists', () => {
    let { container } = build({ multiFilePatch: undefined });
    assert.strictEqual(container.innerHTML, '');
  });

  it('calls surfaceFileAtPath with fixed arguments', () => {
    let { root, surfaceFileAtPath } = build({ relPath: 'whatever.js', stagingStatus: 'staged' });
    atom.commands.dispatch(root()!, commandName('surface'));
    assert.isTrue(surfaceFileAtPath.wasCalled);
    assert.deepEqual(surfaceFileAtPath.mostRecentCall.args, ['whatever.js', 'staged']);
  });
});
