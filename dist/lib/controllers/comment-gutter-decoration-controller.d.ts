import { TextEditor, Workspace } from 'atom';
import { Endpoint } from '../models/endpoint';
interface CommentGutterDecorationControllerProps {
    commentRow: number;
    threadId: string;
    extraClasses?: string[];
    endpoint: Endpoint;
    owner: string;
    repo: string;
    number: number;
    workdir: string;
    editor?: TextEditor;
    workspace: Workspace;
}
export default function CommentGutterDecorationController(rawProps: CommentGutterDecorationControllerProps): import("solid-js").JSX.Element;
export {};
