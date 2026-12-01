import { UseQueryOptions } from '@tanstack/solid-query';
import { Disposable } from 'atom';
import { Accessor } from 'solid-js';
import { Endpoint } from '../models/endpoint';
import { Token } from '../models/github-login-model';
interface QueryData {
    viewer: {
        email: string;
        name: string;
        avatarUrl: string;
        login: string;
    };
}
interface GithubTabHeaderContainerProps {
    endpoint: Endpoint;
    token: Token | null;
    currentWorkDir?: string;
    contextLocked: boolean;
    changeWorkingDirectory(workDir: string): Promise<void>;
    setContextLock(workDir: string, lock: boolean | null | undefined): Promise<void>;
    getCurrentWorkDirs(): Iterable<string>;
    onDidChangeWorkDirs(callback: () => unknown): Disposable;
}
export declare function useGithubTabHeaderContainerQuery(queryOptions?: Accessor<Partial<UseQueryOptions<QueryData>>>): import("@tanstack/solid-query").CreateQueryResult<QueryData, Error>;
export default function GithubTabHeaderContainer(props: GithubTabHeaderContainerProps): import("solid-js").JSX.Element;
export {};
