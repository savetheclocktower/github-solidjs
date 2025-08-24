import { TextBuffer } from 'atom';
interface GitIdentityViewProps {
    usernameBuffer: TextBuffer;
    emailBuffer: TextBuffer;
    canWriteLocal: boolean;
    setLocal(): void;
    setGlobal(): void;
    close(): void;
}
export default function GitIdentityView(props: GitIdentityViewProps): import("solid-js").JSX.Element;
export {};
