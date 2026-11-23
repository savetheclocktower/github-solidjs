import { TextEditor } from 'atom';
import { Endpoint } from '../models/endpoint';
import type { CommentTranslationBundle } from '../models/comment-position';
import type { EditorThread } from './comment-decorations-controller';
export interface EditorCommentDecorationsControllerProps {
    editor: TextEditor;
    endpoint: Endpoint;
    /** The pull request's base repository. */
    owner: string;
    repo: string;
    number: number;
    workdir: string;
    threads: EditorThread[];
    /** This file's entry in `commentTranslations`; undefined if it has none. */
    translations: CommentTranslationBundle | undefined;
}
/** Highlights and gutter icons for one editor's review comments. */
export default function EditorCommentDecorationsController(props: EditorCommentDecorationsControllerProps): import("solid-js").JSX.Element;
