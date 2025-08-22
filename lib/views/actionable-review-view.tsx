import { CommandRegistry, TextBuffer, TextEditor } from 'atom';
import AtomTextEditor from '../atom/atom-text-editor';
import classnames from 'classnames';
import Commands, { Command } from '../atom/commands';
// @ts-ignore
import { shell, remote } from 'electron';
import { createEffect, createSignal, mergeProps } from 'solid-js';
const { Menu, MenuItem, getCurrentWindow } = remote;

const FUNC_EMPTY = () => {};

// MODEL
// originalContent: object
// isPosting?: boolean

// ATOM ENVIRONMENT
// commands: object
// confirm: function

// ACTION METHODS
// contentUpdater: function
// createMenu?: function = new Menu()
// createMenuItem?: function

// RENDER PROP
// render: function

interface ActionableReviewViewProps {
  // Model
  originalContent: any;
  isPosting?: boolean;

  // Atom environment
  commands: CommandRegistry;
  confirm: typeof atom.confirm;

  // Action methods
  contentUpdater(): unknown;
  createMenu?(): typeof Menu;
}

export default function ActionableReviewView (rawProps: ActionableReviewViewProps) {
  const props = mergeProps({
    confirm: FUNC_EMPTY,
    createMenu: () => new Menu(),
    createMenuItem: () => (...args: unknown[]) => new MenuItem(...args)
  }, rawProps)
  let [editing, setEditing] = createSignal(false);

  const onCancel = () => {
    if (buffer.getText() === props.originalContent.body) {
      setEditing(false);
    } else {
      let choice = props.confirm({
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
      return
    }
    try {
      await props.contentUpdater(
        props.originalContent.id,
        text
      );
      setEditing(false);
    } catch (e) {
      buffer.setText(text);
    }
  };

  const reportAbuse = async (commentUrl: string, author: string) => {
    const url = `https://github.com/contact/report-content?report=${encodeURIComponent(author)}&content_url=${encodeURIComponent(commentUrl)}`;
    await shell.openExternal(url);
  };

  const openOnGitHub = async (url: string) => {
    await shell.openExternal(url);
  };

  const showActionsMenu = (event: MouseEvent, content: any, author: { login: string }) => {
    event.preventDefault();
    let menu = props.createMenu();
    if (content.viewerCanUpdate) {
      menu.append(props.createMenuItem({
        label: 'Edit',
        click: () => setEditing(true)
      }));
    }
    menu.append(props.createMenuItem({
      label: 'Open on GitHub',
      click: () => openOnGitHub(content.url)
    }));
    menu.append(props.createMenuItem({
      label: 'Report abuse',
      click: () => reportAbuse(content.url, author.login)
    }));
    menu.popup(getCurrentWindow());
  };

  const [refEditor, setRefEditor] = createSignal<TextEditor | undefined>();
  let refRoot: HTMLDivElement | undefined;

  const buffer = new TextBuffer();

  createEffect((wasEditing) => {
    let isEditing = editing();
    if (isEditing && !wasEditing) {
      buffer.setText(props.originalContent.body);
      // TODO: Ref editor?
    }
  }, editing());

  const editorClassName = classnames('github-Review-editable', {
    'github-Review-editable--disabled': props.isPosting
  });

  const commandsContent = (
    <Commands
      registry={props.commands}
      target={refRoot}
    >
      <Command
        command="github-solidjs:submit-comment"
        callback={onSubmitUpdate}
      />
      <Command
        command="core:cancel"
        callback={onCancel}
      />
    </Commands>

  )

  const editorContent = (
    <div class={editorClassName} ref={refRoot}>
      {commandsContent}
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

  if (editing()) {
    return editorContent;
  } else {
    return props.render(showActionsMenu);
  }
}
