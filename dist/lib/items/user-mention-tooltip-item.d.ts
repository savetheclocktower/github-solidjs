import { Owner } from 'solid-js';
export default class UserMentionTooltipItem {
    username: string;
    private owner;
    private _element;
    private disposeView;
    /**
     * @param owner The reactive owner of the component that shows this tooltip
     *   (`getOwner()` there). The tooltip renders in its own root, outside that
     *   component's tree, so it needs the owner to see its contexts (query
     *   client, GitHub client, Atom services).
     */
    constructor(username: string, owner: Owner | null);
    getElement(): HTMLDivElement;
    get element(): HTMLDivElement;
    destroy(): void;
}
