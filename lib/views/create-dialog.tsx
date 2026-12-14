import { Client } from '@urql/core';
import fs from 'fs-extra';

import GithubLoginModel from '../models/github-login-model';
import Repository from '../models/repository';

import { AcceptProps } from '../controllers/create-dialog-controller';
import {
  CreateDialogParams,
  PublishDialogParams
} from '../controllers/dialogs-controller';

import CreateDialogContainer from '../containers/create-dialog-container';

import { GitError } from '../git-shell-out-strategy';
import createRepositoryMutation, {
  createSha256RepositoryViaRest,
  RepositoryVisibility
} from '../mutations/create-repository';

export async function createRepository(
  {
    ownerID,
    name,
    visibility,
    localPath,
    protocol,
    sourceRemoteName
  }: CreateDialogParams,
  {
    clone,
    client
  }: {
    clone: (
      remoteUrl: string,
      projectPath: string,
      sourceRemoteName?: string
    ) => Promise<void>;
    client: Client;
  }
) {
  await fs.ensureDir(localPath, 0o755);
  const repository = await createRepositoryMutation(client, {
    name,
    ownerID,
    visibility: visibility as RepositoryVisibility
  });
  const sourceURL = protocol === 'ssh' ? repository.sshUrl : repository.url;
  await clone(sourceURL, localPath, sourceRemoteName);
}

export async function publishRepository(
  {
    ownerID,
    name,
    visibility,
    protocol,
    sourceRemoteName
  }: PublishDialogParams,
  {
    repository,
    client,
    token
  }: { repository: Repository; client: Client; token: string }
) {
  let defaultBranchName, wasEmpty;
  if (repository.isEmpty()) {
    wasEmpty = true;
    await repository.init();
    defaultBranchName = 'master';
  } else {
    wasEmpty = false;
    const branchSet = await repository.getBranches();
    const branchNames = new Set(branchSet.getNames());
    if (branchNames.has('master')) {
      defaultBranchName = 'master';
    } else {
      const head = branchSet.getHeadBranch();
      if (head.isPresent()) {
        defaultBranchName = head.getName();
      }
    }
  }
  if (!defaultBranchName) {
    throw new Error(
      'Unable to determine the desired default branch from the repository'
    );
  }

  // A SHA-256 repository can only be pushed to a SHA-256 remote, and only
  // REST can create one. (`git init` sets this config key, so this also
  // covers the `wasEmpty` case, where `init.defaultObjectFormat` decides.)
  const objectFormat = await repository.getConfig('extensions.objectFormat');
  const params = {
    name,
    ownerID,
    visibility: visibility as RepositoryVisibility
  };
  const created =
    objectFormat === 'sha256'
      ? await createSha256RepositoryViaRest(client, token, params)
      : await createRepositoryMutation(client, params);
  const sourceURL = protocol === 'ssh' ? created.sshUrl : created.url;
  const remote = await repository.addRemote(sourceRemoteName, sourceURL);
  if (!wasEmpty) {
    await repository.push(defaultBranchName, { remote, setUpstream: true });
  }
}

interface CreateDialogProps {
  // Model
  loginModel: GithubLoginModel;
  request: {
    identifier: 'create' | 'publish';
    getParams(): Record<string, string>;
    cancel(): unknown;
    accept(props: AcceptProps): unknown;
  };
  error?: GitError;
  inProgress: boolean;
}

export default function CreateDialog(props: CreateDialogProps) {
  return <CreateDialogContainer {...props} />;
}
