import { Accessor } from 'solid-js';

import GithubLoginModel, { Token } from '../models/github-login-model';

import { useModelResource } from './use-model-value';

export function useGithubLogin(
  model: () => GithubLoginModel,
  fetchToken: (model: GithubLoginModel) => Promise<Token>
): [
  Accessor<Token | null>,
  {
    isValid: Accessor<boolean>;
    refetch: () => void;
  }
] {
  const [rawToken, { refetch }] = useModelResource(model, fetchToken);
  const token = () => rawToken() ?? null;
  let isValid = () => typeof token() === 'string';
  return [token, { isValid, refetch }];
}
