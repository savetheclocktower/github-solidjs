import { Accessor } from 'solid-js';
import GithubLoginModel, { Token } from '../models/github-login-model';
export declare function useGithubLogin(model: () => GithubLoginModel, fetchToken: (model: GithubLoginModel) => Promise<Token>): [
    Accessor<Token | null>,
    {
        isValid: Accessor<boolean>;
        refetch: () => void;
    }
];
