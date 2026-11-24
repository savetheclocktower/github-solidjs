import { AbstractRemote } from './remote';
export default class RemoteSet {
    byName: Map<string, AbstractRemote>;
    byDotcomRepo: Map<string, AbstractRemote[]>;
    protocolCount: Map<string, number>;
    constructor(iterable?: AbstractRemote[]);
    add(remote: AbstractRemote): void;
    isEmpty(): boolean;
    size(): number;
    withName(name: string | null): AbstractRemote;
    [Symbol.iterator](): MapIterator<AbstractRemote>;
    filter(predicate: (remote: AbstractRemote, index: number, array: AbstractRemote[]) => boolean): RemoteSet;
    matchingGitHubRepository(owner: string, name: string): AbstractRemote[];
    mostUsedProtocol(choices: Array<'https' | 'ssh'>): "ssh" | "https";
}
