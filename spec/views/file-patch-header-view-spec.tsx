import { fireEvent } from '@solidjs/testing-library';
import path from 'path';
import { ComponentProps } from 'solid-js';
import { createStore } from 'solid-js/store';

import FilePatchHeaderView from '../../lib/views/file-patch-header-view';

import { assert } from '../helpers';
import { renderWithPulsar } from '../render';

type Props = ComponentProps<typeof FilePatchHeaderView>;

// Port changes: `itemType` is the item's class name rather than the class.
// The collapse/expand cases no longer check for a metrics event (telemetry
// was removed).

describe('FilePatchHeaderView', () => {
  let relPath = path.join('dir', 'a.txt');

  function build(overrides: Partial<Props> = {}) {
    let [props, setProps] = createStore<Props>({
      itemType: 'CommitPreviewItem',
      relPath,
      isCollapsed: false,
      stagingStatus: 'unstaged',
      isPartiallyStaged: false,
      hasUndoHistory: false,
      hasMultipleFileSelections: false,
      undoLastDiscard: () => {},
      diveIntoMirrorPatch: () => {},
      openFile: () => {},
      toggleFile: () => {},
      triggerExpand: () => {},
      triggerCollapse: () => {},
      ...overrides
    });
    let result = renderWithPulsar(() => <FilePatchHeaderView {...props} />);
    let find = <T extends HTMLElement = HTMLElement>(selector: string) =>
      result.container.querySelector<T>(selector);
    return { ...result, setProps, find, title: () => find('.github-FilePatchView-title')!.textContent };
  }

  describe('the title', () => {
    it('renders relative file path', () => {
      assert.strictEqual(build().title(), relPath);
    });

    describe('when `ChangedFileItem`', () => {
      it('renders staging status for an unstaged patch', () => {
        let { title } = build({ itemType: 'ChangedFileItem', stagingStatus: 'unstaged' });
        assert.strictEqual(title(), `Unstaged Changes for ${relPath}`);
      });

      it('renders staging status for a staged patch', () => {
        let { title } = build({ itemType: 'ChangedFileItem', stagingStatus: 'staged' });
        assert.strictEqual(title(), `Staged Changes for ${relPath}`);
      });
    });

    it('renders title for a renamed file as oldPath → newPath', () => {
      let oldPath = path.join('dir', 'a.txt');
      let newPath = path.join('dir', 'b.txt');
      let { title } = build({ relPath: oldPath, newPath });
      assert.strictEqual(title(), `${oldPath} → ${newPath}`);
    });
  });

  describe('collapsing and expanding', () => {
    describe('when itemType is ChangedFileItem', () => {
      it('does not render collapse button', () => {
        let { find } = build({ itemType: 'ChangedFileItem' });
        assert.isNull(find('.github-FilePatchView-collapseButton'));
      });
    });

    describe('when itemType is not ChangedFileItem', () => {
      describe('when patch is collapsed', () => {
        it('renders a button with a chevron-right icon', () => {
          let { find } = build({ isCollapsed: true });
          assert.isNotNull(find('.github-FilePatchView-collapseButton'));
          assert.isNotNull(find('.github-FilePatchView-collapseButtonIcon.icon-chevron-right'));
        });

        it('calls triggerExpand when clicked', () => {
          let triggerExpand = jasmine.createSpy('triggerExpand');
          let { find } = build({ isCollapsed: true, triggerExpand });
          assert.isFalse(triggerExpand.wasCalled);

          fireEvent.click(find('.github-FilePatchView-collapseButton')!);

          assert.isTrue(triggerExpand.wasCalled);
        });
      });

      describe('when patch is expanded', () => {
        it('renders a button with a chevron-down icon', () => {
          let { find } = build({ isCollapsed: false });
          assert.isNotNull(find('.github-FilePatchView-collapseButton'));
          assert.isNotNull(find('.github-FilePatchView-collapseButtonIcon.icon-chevron-down'));
        });

        it('calls triggerCollapse when clicked', () => {
          let triggerCollapse = jasmine.createSpy('triggerCollapse');
          let { find } = build({ isCollapsed: false, triggerCollapse });
          assert.isFalse(triggerCollapse.wasCalled);

          fireEvent.click(find('.github-FilePatchView-collapseButton')!);

          assert.isTrue(triggerCollapse.wasCalled);
        });
      });
    });
  });

  describe('the button group', () => {
    it('includes undo discard if ChangedFileItem, undo history is available, and the patch is unstaged', () => {
      let undoLastDiscard = jasmine.createSpy('undoLastDiscard');
      let { find, setProps } = build({
        itemType: 'ChangedFileItem',
        hasUndoHistory: true,
        stagingStatus: 'unstaged',
        undoLastDiscard
      });
      assert.isNotNull(find('button.icon-history'));

      fireEvent.click(find('button.icon-history')!);
      assert.isTrue(undoLastDiscard.wasCalled);

      setProps({ hasUndoHistory: false, stagingStatus: 'unstaged' });
      assert.isNull(find('button.icon-history'));

      setProps({ hasUndoHistory: true, stagingStatus: 'staged' });
      assert.isNull(find('button.icon-history'));
    });

    function patchToggleTest(stagingStatus: 'unstaged' | 'staged', buttonClass: string, oppositeButtonClass: string) {
      return () => {
        let diveIntoMirrorPatch = jasmine.createSpy('diveIntoMirrorPatch');
        let { find } = build({ stagingStatus, diveIntoMirrorPatch, isPartiallyStaged: true });

        assert.isNotNull(find(`button.${buttonClass}`), `${buttonClass} expected`);
        assert.isNull(find(`button.${oppositeButtonClass}`), `${oppositeButtonClass} not expected`);

        fireEvent.click(find(`button.${buttonClass}`)!);
        assert.isTrue(diveIntoMirrorPatch.wasCalled);
      };
    }

    describe('when the patch is partially staged', () => {
      it('includes a toggle to staged button when unstaged', patchToggleTest('unstaged', 'icon-tasklist', 'icon-list-unordered'));
      it('includes a toggle to unstaged button when staged', patchToggleTest('staged', 'icon-list-unordered', 'icon-tasklist'));
    });

    describe('the jump-to-file button', () => {
      it('calls the jump to file action prop', () => {
        let openFile = jasmine.createSpy('openFile');
        let { find } = build({ openFile });
        fireEvent.click(find('button.icon-code')!);
        assert.isTrue(openFile.wasCalled);
      });

      it('is singular when selections exist within a single file patch', () => {
        let { find } = build({ hasMultipleFileSelections: false });
        assert.strictEqual(find('button.icon-code')!.textContent!.trim(), 'Jump To File');
      });

      it('is plural when selections exist within multiple file patches', () => {
        let { find } = build({ hasMultipleFileSelections: true });
        assert.strictEqual(find('button.icon-code')!.textContent!.trim(), 'Jump To Files');
      });
    });

    function toggleFileTest(stagingStatus: 'unstaged' | 'staged', buttonClass: string, oppositeButtonClass: string) {
      return () => {
        let toggleFile = jasmine.createSpy('toggleFile');
        let { find } = build({ toggleFile, stagingStatus });

        assert.isNotNull(find(`button.${buttonClass}`), `${buttonClass} expected`);
        assert.isNull(find(`button.${oppositeButtonClass}`), `${oppositeButtonClass} not expected`);

        fireEvent.click(find(`button.${buttonClass}`)!);
        assert.isTrue(toggleFile.wasCalled);
      };
    }

    it('includes a stage file button when unstaged', toggleFileTest('unstaged', 'icon-move-down', 'icon-move-up'));
    it('includes an unstage file button when staged', toggleFileTest('staged', 'icon-move-up', 'icon-move-down'));

    it('does not render buttons when in a CommitDetailItem', () => {
      let { find } = build({ itemType: 'CommitDetailItem' });
      assert.isNull(find('.btn-group'));
    });

    it('does not render buttons when in an IssueishDetailItem', () => {
      let { find } = build({ itemType: 'IssueishDetailItem' });
      assert.isNull(find('.btn-group'));
    });
  });
});
