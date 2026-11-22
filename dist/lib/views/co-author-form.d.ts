import { JSX } from 'solid-js';
import Author from '../models/author';
interface CoAuthorFormProps {
    /**
     * Initial name, prefilled from what the user typed in the co-author picker.
     */
    name?: string;
    /**
     * Called with the new co-author when the user confirms a valid name and
     * email.
     */
    onSubmit?: (author: Author) => void;
    /** Called when the user cancels (Escape, or the Cancel button). */
    onCancel?: () => void;
}
export default function CoAuthorForm(rawProps: CoAuthorFormProps): JSX.Element;
export {};
