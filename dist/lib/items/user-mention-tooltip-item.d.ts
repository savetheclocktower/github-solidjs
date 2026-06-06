export default class UserMentionTooltipItem {
    username: string;
    _element?: HTMLDivElement;
    constructor(username: string);
    getElement(): HTMLDivElement;
    get element(): HTMLDivElement;
    destroy(): void;
}
