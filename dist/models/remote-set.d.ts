import { AbstractRemote } from './remote';
export default class RemoteSet {
    byName: Map<string, AbstractRemote>;
    byDotcomRepo: Map<string, AbstractRemote[]>;
    protocolCount: Map<string, number>;
    constructor(iterable?: AbstractRemote[]);
    add(remote: any): void;
    isEmpty(): boolean;
    size(): number;
    withName(name: string): AbstractRemote;
    [Symbol.iterator](): MapIterator<AbstractRemote>;
    filter(predicate: any): RemoteSet;
    matchingGitHubRepository(owner: string, name: string): AbstractRemote[];
    mostUsedProtocol(choices: string[]): string;
}
