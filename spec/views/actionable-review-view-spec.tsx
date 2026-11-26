import { fireEvent, screen } from '@solidjs/testing-library';
import type { TextEditorElement } from 'atom';

import ActionableReviewView from '../../lib/views/actionable-review-view';
import { assert, waitForCondition } from '../helpers';
import { renderWithPulsar } from '../render';

type Content = Parameters<
  Parameters<typeof ActionableReviewView>[0]['render']
>[0] extends (event: MouseEvent, content: infer C, ...rest: never[]) => void
  ? C
  : never;

type MenuItemOptions = { label?: string; click?: () => unknown };

describe('ActionableReviewView', () => {
  let menus: Array<{ items: MenuItemOptions[]; popup: jasmine.Spy }>;
  let contentUpdater: jasmine.Spy;

  // Stand-ins for Electron's `Menu`/`MenuItem`: record what would be shown.
  let createMenu = () => {
    let menu = {
      items: [] as MenuItemOptions[],
      popup: jasmine.createSpy('popup')
    };
    menus.push(menu);
    return {
      append: (item: MenuItemOptions) => menu.items.push(item),
      popup: menu.popup
    } as unknown as Electron.Menu;
  };
  let createMenuItem = (options: MenuItemOptions) =>
    options as unknown as Electron.MenuItem;

  let comment = (overrides: Record<string, unknown> = {}) =>
    ({
      id: 'comment-1',
      body: 'Original **text**',
      url: 'https://github.com/owner/repo/pull/1#discussion_r1',
      viewerCanUpdate: true,
      viewerCanDelete: true,
      author: { login: 'someone' },
      ...overrides
    }) as unknown as Content;

  /** Renders the view with a button that opens its actions menu. */
  let renderView = (
    content: Content,
    extra: { contentDeleter?: jasmine.Spy } = {}
  ) =>
    renderWithPulsar(() => (
      <ActionableReviewView
        originalContent={content}
        contentUpdater={contentUpdater}
        contentDeleter={extra.contentDeleter}
        createMenu={createMenu}
        createMenuItem={createMenuItem}
        render={(showActionsMenu) => (
          <button
            onClick={(event) =>
              showActionsMenu(event, content, (content as any).author)
            }
          >
            Actions
          </button>
        )}
      />
    ));

  let openMenu = () => {
    fireEvent.click(screen.getByRole('button', { name: 'Actions' }));
    return menus[menus.length - 1];
  };
  let labels = (menu: { items: MenuItemOptions[] }) =>
    menu.items.map((item) => item.label);
  let choose = (menu: { items: MenuItemOptions[] }, label: string) =>
    menu.items.find((item) => item.label === label)!.click!();
  let editor = () =>
    document.querySelector<TextEditorElement>(
      '.github-Review-editable atom-text-editor'
    );

  beforeEach(() => {
    menus = [];
    contentUpdater = jasmine.createSpy('contentUpdater');
  });

  describe('the actions menu', () => {
    it('offers Edit, Delete, Open on GitHub, and Report abuse', () => {
      renderView(comment(), { contentDeleter: jasmine.createSpy('delete') });
      let menu = openMenu();

      assert.deepEqual(labels(menu), [
        'Edit',
        'Delete',
        'Open on GitHub',
        'Report abuse'
      ]);
      expect(menu.popup.callCount).toBe(1);
    });

    it('leaves out Edit when the viewer can’t update the content', () => {
      renderView(comment({ viewerCanUpdate: false }), {
        contentDeleter: jasmine.createSpy('delete')
      });

      assert.isFalse(labels(openMenu()).includes('Edit'));
    });

    it('leaves out Delete when the viewer can’t delete the content', () => {
      renderView(comment({ viewerCanDelete: false }), {
        contentDeleter: jasmine.createSpy('delete')
      });

      assert.isFalse(labels(openMenu()).includes('Delete'));
    });

    it('leaves out Delete when there’s nothing to delete with', () => {
      // Review summaries: no `contentDeleter` (and no `viewerCanDelete`).
      renderView(comment({ viewerCanDelete: undefined }));

      assert.isFalse(labels(openMenu()).includes('Delete'));
    });

    it('leaves out Report abuse for content without an author', () => {
      renderView(comment({ author: null }));

      assert.isFalse(labels(openMenu()).includes('Report abuse'));
    });

    it('deletes the content by ID', () => {
      let contentDeleter = jasmine.createSpy('delete');
      renderView(comment(), { contentDeleter });

      choose(openMenu(), 'Delete');

      expect(contentDeleter).toHaveBeenCalledWith('comment-1');
    });
  });

  describe('editing', () => {
    // Regression: Edit opened an empty editor instead of the current text.
    it('starts with the content’s current text', () => {
      renderView(comment());

      choose(openMenu(), 'Edit');

      assert.strictEqual(editor()?.getModel().getText(), 'Original **text**');
    });

    it('focuses the editor', async () => {
      renderView(comment());

      choose(openMenu(), 'Edit');

      await waitForCondition(
        () => !!editor()?.contains(document.activeElement),
        'the editor to have focus',
        2000
      );
    });

    it('saves changed text and stops editing', async () => {
      renderView(comment());
      choose(openMenu(), 'Edit');
      editor()!.getModel().setText('Revised text');

      fireEvent.click(screen.getByRole('button', { name: 'Update comment' }));

      expect(contentUpdater).toHaveBeenCalledWith('comment-1', 'Revised text');
      await waitForCondition(() => editor() === null, 'editing to end', 2000);
    });

    it('doesn’t save unchanged text', () => {
      renderView(comment());
      choose(openMenu(), 'Edit');

      fireEvent.click(screen.getByRole('button', { name: 'Update comment' }));

      expect(contentUpdater).not.toHaveBeenCalled();
      assert.isTrue(editor() === null);
    });

    it('cancels without asking when nothing changed', () => {
      let confirm = spyOn(atom, 'confirm');
      renderView(comment());
      choose(openMenu(), 'Edit');

      fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));

      expect(confirm).not.toHaveBeenCalled();
      assert.isTrue(editor() === null);
    });

    it('asks before discarding changes on cancel', () => {
      // 1 is "Cancel" in the confirmation: keep editing.
      let confirm = spyOn(atom, 'confirm').andReturn(1);
      renderView(comment());
      choose(openMenu(), 'Edit');
      editor()!.getModel().setText('Unsaved');

      fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));

      expect(confirm.callCount).toBe(1);
      assert.isTrue(editor() !== null);
    });
  });
});
