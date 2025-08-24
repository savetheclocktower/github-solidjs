import { Component } from 'solid-js';
import TabGroup from '../tab-group';
import { CommandRegistry } from 'atom';
interface TabbableProps {
    component: Component;
    tabGroup: TabGroup;
    commands: CommandRegistry;
    autofocus?: boolean;
    passCommands?: boolean;
}
export declare function TabbableWrapper(rawProps: TabbableProps): import("solid-js").JSX.Element;
export declare function TabbableTextEditor(props: any): import("solid-js").JSX.Element;
export declare function TabbableInput(props: any): import("solid-js").JSX.Element;
export declare function TabbableButton(props: any): import("solid-js").JSX.Element;
export declare function TabbableSummary(props: any): import("solid-js").JSX.Element;
export declare function TabbableSelect(props: any): import("solid-js").JSX.Element;
export {};
