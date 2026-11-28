import remote from '@electron/remote';
import { TextBuffer, TextEditor } from 'atom';
import classnames from 'classnames';
import {
  createContext,
  createEffect,
  createSignal,
  JSX,
  mergeProps,
  onCleanup,
  Show,
  useContext
} from 'solid-js';

import AtomTextEditor from '../atom/atom-text-editor';
import Commands, { Command } from '../atom/commands';
import { useAtom } from '../atom-environment';

// import { AbstractAuthor } from '../models/author';
import { RSAPullRequestReview } from '../accumulators/review-summaries-accumulator';
import { RCAReviewComment } from '../accumulators/review-threads-accumulator';
import { commandName } from '../package-config';

const { Menu, MenuItem, getCurrentWindow } = remote;

const FUNC_EMPTY = () => {};

/** Makes the "…" actions menu. */
export interface ActionsMenuFactory {
  createMenu(): Electron.Menu;
  createMenuItem(options: Electron.MenuItemConstructorOptions): Electron.MenuItem;
}

/**
 * Where review views get their actions menus: Electron's, unless something
 * above provides another (specs do, to see and use the menu). A view's own
 * `createMenu`/`createMenuItem` props take precedence.
 */
export const ActionsMenuContext = createContext<ActionsMenuFactory>({
  createMenu: () => new Menu(),
  createMenuItem: (options) => new MenuItem(options)
});

export type ShowActionsMenuCallback<
  T extends { author?: unknown } = { author?: unknown } & unknown
> = (event: MouseEvent, content: T, author: T['author']) => void;

interface ActionableReviewViewProps {
  // Model
  originalContent: RSAPullRequestReview | RCAReviewComment;
  isPosting?: boolean;

  // Action methods
  contentUpdater(id: string | number, text: string): unknown;
  contentDeleter?(commentId: string): Promise<void>;
  createMenu?(): Electron.Menu;
  createMenuItem?(
    options: Electron.MenuItemConstructorOptions
  ): Electron.MenuItem;
  // children: (showActionsMenu: ShowActionsMenuCallback) => JSX.Element;

  render(
    showActionsMenu: ShowActionsMenuCallback<
      RCAReviewComment | RSAPullRequestReview
    >
  ): JSX.Element;
}

export default function ActionableReviewView(
  rawProps: ActionableReviewViewProps
) {
  const { commands, confirm, notifications } = useAtom();
  const menuFactory = useContext(ActionsMenuContext);
  const props = mergeProps(
    {
      createMenu: () => menuFactory.createMenu(),
      createMenuItem: (options: Electron.MenuItemConstructorOptions) =>
        menuFactory.createMenuItem(options)
    },
    rawProps
  );
  let [editing, setEditing] = createSignal(false);

  const onCancel = () => {
    if (buffer.getText() === props.originalContent.body) {
      setEditing(false);
    } else {
      let choice = confirm({
        message: 'Are you sure you want to discard your unsaved changes?',
        buttons: ['OK', 'Cancel']
      });
      if (choice === 0) {
        setEditing(false);
      }
    }
  };

  const onSubmitUpdate = async () => {
    let text = buffer.getText();
    if (text === props.originalContent.body || text === '') {
      setEditing(false);
      return;
    }
    try {
      await props.contentUpdater(props.originalContent.id, text);
      setEditing(false);
    } catch (e) {
      // Ignore this. If it gets this far, it's been rethrown from something
      // that already generated an error notification, so there's nothing left
      // to do.
    }
  };

  const reportAbuse = async (commentUrl: string, author: string) => {
    const url = `https://github.com/contact/report-content?report=${encodeURIComponent(
      author
    )}&content_url=${encodeURIComponent(commentUrl)}`;
    await atom.openExternal(url);
  };

  const openOnGitHub = async (url: string) => {
    await atom.openExternal(url);
  };

  const showActionsMenu: ShowActionsMenuCallback<
    RSAPullRequestReview | RCAReviewComment
  > = (event, content, author) => {
    event.preventDefault();
    let menu = props.createMenu();
    if (content.viewerCanUpdate) {
      menu.append(
        props.createMenuItem({
          label: 'Edit',
          click: () => startEditing()
        })
      );
    }
    if (
      props.contentDeleter &&
      'viewerCanDelete' in content &&
      content.viewerCanDelete
    ) {
      menu.append(
        props.createMenuItem({
          label: 'Delete',
          click: () => props.contentDeleter!(content.id)
        })
      );
    }
    menu.append(
      props.createMenuItem({
        label: 'Open on GitHub',
        click: () => openOnGitHub(content.url)
      })
    );
    let login = author?.login;
    if (login) {
      menu.append(
        props.createMenuItem({
          label: 'Report abuse',
          click: () => reportAbuse(content.url, login)
        })
      );
    }
    menu.popup({ window: getCurrentWindow() });
  };

  const [refEditor, setRefEditor] = createSignal<TextEditor | undefined>();

  const buffer = new TextBuffer();

  const startEditing = () => {
    buffer.setText(props.originalContent.body);
    setEditing(true);
  };

  // Focus the editor once it's on the page. `AtomTextEditor` attaches its
  // element in its own `onMount`, after this effect runs, so wait a frame.
  createEffect(() => {
    let editor = editing() ? refEditor() : undefined;
    if (!editor) return;
    let frame = requestAnimationFrame(() => editor.getElement().focus());
    onCleanup(() => cancelAnimationFrame(frame));
  });

  const editorClassNames = () =>
    classnames('github-Review-editable', {
      'github-Review-editable--disabled': props.isPosting
    });

  const [root, setRoot] = createSignal<HTMLDivElement>();

  const editorContent = () => (
    <div class={editorClassNames()} ref={setRoot}>
      <Commands target={root()}>
        <Command
          command={commandName('submit-comment')}
          callback={onSubmitUpdate}
        />
        <Command command="core:cancel" callback={onCancel} />
      </Commands>
      <AtomTextEditor
        buffer={buffer}
        lineNumberGutterVisible={false}
        softWrapped={true}
        autoHeight={true}
        readOnly={props.isPosting}
        refModel={setRefEditor}
      />
      <footer class="github-Review-editable-footer">
        <button
          class="github-Review-editableCancelButton btn btn-sm"
          title="Cancel editing comment"
          disabled={props.isPosting}
          onClick={onCancel}
        >
          Cancel
        </button>
        <button
          class="github-Review-updateCommentButton btn btn-sm btn-primary"
          title="Update comment"
          disabled={props.isPosting}
          onClick={onSubmitUpdate}
        >
          Update comment
        </button>
      </footer>
    </div>
  );

  return (
    <Show when={editing()} fallback={props.render(showActionsMenu)}>
      {editorContent()}
    </Show>
  );
}
