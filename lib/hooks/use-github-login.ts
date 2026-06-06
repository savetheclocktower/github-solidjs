import { Accessor, createEffect, createSignal, on } from 'solid-js';

import GithubLoginModel, { Token } from '../models/github-login-model';
import ModelObserver from '../models/model-observer';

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
  let [token, setToken] = createSignal<Token | null>(null);
  const modelObserver = new ModelObserver<GithubLoginModel, Token>({
    fetchData: fetchToken,
    didUpdate(_, newData) {
      setToken(newData);
    }
  });
  createEffect(on(model, (newModel) => modelObserver.setActiveModel(newModel)));
  let isValid = () => typeof token() === 'string';
  const refetch = () => modelObserver.refreshModelData();
  return [token, { isValid, refetch }];
}
