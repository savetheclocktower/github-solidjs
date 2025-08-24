import { CommandRegistry } from 'atom';
declare const Menu: any;
interface ActionableReviewViewProps {
    originalContent: any;
    isPosting?: boolean;
    commands: CommandRegistry;
    confirm: typeof atom.confirm;
    contentUpdater(): unknown;
    createMenu?(): typeof Menu;
}
export default function ActionableReviewView(rawProps: ActionableReviewViewProps): any;
export {};
