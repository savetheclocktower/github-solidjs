import { Disposable } from 'atom';
import fs from 'fs-extra';
import path from 'path';
import { ComponentProps } from 'solid-js';

import CommitPreviewController from '../../lib/controllers/commit-preview-controller';
import MultiFilePatch from '../../lib/models/patch/multi-file-patch';
import Repository from '../../lib/models/repository';
import { commandName } from '../../lib/package-config';

import { assert, buildRepository, cloneRepository, sizeDiffViews } from '../helpers';
import { renderWithPulsar } from '../render';

type Props = ComponentProps<typeof CommitPreviewController>;

// Port changes: the original called the MultiFilePatchController's `surface`
// prop; this dispatches the view's surface command. Dropped: "passes
// unrecognized props" (the props are typed now).

describe('CommitPreviewController', () => {
  let repository: Repository;
  let workdirPath: string;
  let multiFilePatch: MultiFilePatch;

  sizeDiffViews();

  beforeEach(async () => {
    jasmine.useRealClock();
    workdirPath = await cloneRepository('three-files');
    repository = await buildRepository(workdirPath);
    await fs.writeFile(path.join(workdirPath, 'a.txt'), 'changed\n');
    await repository.stageFiles(['a.txt']);
    multiFilePatch = await repository.getStagedChangesPatch();
  });

  function build(overrides: Partial<Props> = {}) {
    let surfaceToCommitPreviewButton = jasmine.createSpy('surfaceToCommitPreviewButton');
    let props = {
      repository,
      workingDirectory: workdirPath,
      itemType: 'CommitPreviewItem',
      workdirContextPool: null as never,
      stagingStatus: 'staged',
      multiFilePatch,
      destroy: () => {},
      discardLines: () => {},
      undoLastDiscard: () => {},
      onWillUpdatePatch: () => new Disposable(),
      onDidUpdatePatch: () => new Disposable(),
      surfaceToCommitPreviewButton,
      ...overrides
    } as Props;
    let result = renderWithPulsar(() => <CommitPreviewController {...props} />);
    Object.assign(result.container.style, { height: '800px', width: '800px', display: 'flex' });
    let root = () => result.container.querySelector<HTMLElement>('.github-FilePatchView');
    return { ...result, root, surfaceToCommitPreviewButton };
  }

  it('renders the staged changes in a MultiFilePatchController', () => {
    let { root } = build();
    assert.isNotNull(root());
    assert.include(root()!.textContent!, 'a.txt');
  });

  it('calls surfaceToCommitPreviewButton', () => {
    let { root, surfaceToCommitPreviewButton } = build();
    atom.commands.dispatch(root()!, commandName('surface'));
    assert.isTrue(surfaceToCommitPreviewButton.wasCalled);
  });
});
