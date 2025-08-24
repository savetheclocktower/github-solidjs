export default class BaseTabItem {
    options: {
        title: string;
        iconName: string;
        defaultLocation?: string;
    };
    element: HTMLDivElement;
    static DEFAULT_OPTIONS: {
        title: string;
        iconName: string;
    };
    constructor(options?: {});
    getTitle(): string;
    getIconName(): string;
    getDefaultLocation(): string | undefined;
    renderIntoContainer(): () => void;
    render(): null;
}
