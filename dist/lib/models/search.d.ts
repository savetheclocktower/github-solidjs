import { AbstractRemote } from './remote';
export default class Search {
    name: string;
    query: string;
    attrs: Record<symbol, unknown>;
    constructor(name: string, query: string, attrs?: Record<string, unknown>);
    getName(): string;
    createQuery(): string;
    isNull(): {};
    showCreateOnEmpty(): {};
    getWebURL(remote: AbstractRemote): string;
    static inRemote(remote: AbstractRemote, name: string, query: string, attrs?: Record<symbol, string>): Search;
}
export declare const NULL_SEARCH: Search;
