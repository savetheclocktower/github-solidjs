import { TextEditor } from 'atom';
import path from 'path';
import { createSignal } from 'solid-js';

import RepositoryConflictController from '../../lib/controllers/repository-conflict-controller';
import ResolutionProgress from '../../lib/models/conflicts/resolution-progress';
import Repository from '../../lib/models/repository';
import { commandName, configKey } from '../../lib/package-config';

import { assert, buildRepository, cloneRepository, waitForCondition } from '../helpers';
import { renderWithPulsar } from '../render';

// Port change: each EditorConflictController is detected by the conflict
// banner decorations it adds to its editor.

describe('RepositoryConflictController', () => {
  let workdirPath: string;
  let repository: Repository;
  let editors: TextEditor[];

  beforeEach(async () => {
    jasmine.useRealClock();
    atom.config.set(configKey('graphicalConflictResolution'), true);
    workdirPath = await cloneRepository('merge-conflict');
    repository = await buildRepository(workdirPath);
    editors = [];
  });

  let merge = () => assert.isRejected(repository.git.merge('origin/branch'));
  let openEditors = async () => {
    editors = (await Promise.all(
      ['modified-on-both-ours.txt', 'modified-on-both-theirs.txt'].map((basename) =>
        atom.workspace.open(path.join(workdirPath, basename))
      )
    )) as TextEditor[];
  };
  let render = () => renderWithPulsar(() => <RepositoryConflictController repository={repository} resolutionProgress={new ResolutionProgress()} refreshResolutionProgress={() => {}} />);
  /** How many open editors have an EditorConflictController. */
  let controlled = () =>
    editors.filter((e) => e.getLineDecorations({ class: 'github-ConflictOursBanner' }).length > 0).length;
  let settle = () => new Promise((resolve) => setTimeout(resolve, 300));

  describe('with no conflicts', () => {
    it('renders no children', async () => {
      await openEditors();
      render();
      await settle();
      assert.strictEqual(controlled(), 0);
    });
  });

  describe('with conflicts but no open editors', () => {
    it('renders no children', async () => {
      await merge();
      let { container } = render();
      await settle();
      assert.lengthOf(atom.workspace.getTextEditors(), 0);
      assert.strictEqual(container.firstElementChild!.childElementCount, 0);
    });
  });

  describe('with conflicts and open editors', () => {
    it('renders an EditorConflictController for each conflicting editor', async () => {
      await merge();
      await openEditors();
      render();
      await waitForCondition(() => controlled() === 2, 'two controllers');
    });

    it('notices conflicts from a merge that happens later', async () => {
      await openEditors();
      render();
      await settle();
      assert.strictEqual(controlled(), 0);

      await merge();
      repository.refresh();
      await Promise.all(editors.map((e) => e.getBuffer().reload()));
      await waitForCondition(() => controlled() === 2, 'two controllers');
    });

    // pulsar-edit/github#42: after switching to a repository with no working
    // directory, the previous repository's conflict paths linger until the
    // new fetch finishes. The original joined them onto the new repository's
    // (null) working directory and threw.
    it('handles a switch to a repository with no working directory', async () => {
      await merge();
      await openEditors();
      let [repo, setRepo] = createSignal(repository);
      renderWithPulsar(() => <RepositoryConflictController repository={repo()} resolutionProgress={new ResolutionProgress()} refreshResolutionProgress={() => {}} />);
      await waitForCondition(() => controlled() === 2, 'two controllers');

      assert.doesNotThrow(() => setRepo(Repository.absent()));
      await waitForCondition(() => controlled() === 0, 'the controllers to go away');
    });
  });

  it("resolves only in the editor whose command ran, not in other conflicted editors", async () => {
    await merge();
    await openEditors();
    render();
    await waitForCondition(() => controlled() === 2, 'two controllers');
    let [first, second] = editors;
    let secondText = second.getText();

    // Both cursors sit inside a conflict.
    for (let editor of editors) {
      let row = editor.getBuffer().getLines().findIndex((line) => line.startsWith('<<<<<<<'));
      editor.setCursorBufferPosition([row + 1, 0]);
    }
    atom.commands.dispatch(atom.views.getView(first), commandName('resolve-as-ours'));

    assert.notInclude(first.getText(), '<<<<<<<');
    assert.strictEqual(second.getText(), secondText);
  });

  describe('with the configuration option disabled', () => {
    beforeEach(() => {
      atom.config.set(configKey('graphicalConflictResolution'), false);
    });

    it('renders no children', async () => {
      await merge();
      await openEditors();
      render();
      await settle();
      assert.strictEqual(controlled(), 0);
    });

    it('renders them once the option is enabled', async () => {
      await merge();
      await openEditors();
      render();
      await settle();
      atom.config.set(configKey('graphicalConflictResolution'), true);
      await waitForCondition(() => controlled() === 2, 'two controllers');
    });
  });
});
