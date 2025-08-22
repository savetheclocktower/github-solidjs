import fs from 'fs-extra';

import CreateDialogContainer from '../containers/create-dialog-container';
import createRepositoryMutation from '../mutations/create-repository';
import Repository from '../models/repository';
import GithubLoginModel from '../models/github-login-model';
import { CommandRegistry, Config, Workspace } from 'atom';
import { CreateDialogParams, PublishDialogParams } from '../controllers/dialogs-controller';
import { GitError } from '../git-shell-out-strategy';

export async function createRepository(
  { ownerID, name, visibility, localPath, protocol, sourceRemoteName }: CreateDialogParams,
  { clone, relayEnvironment }: {
    clone: (
      remoteUrl: string,
      projectPath: string,
      sourceRemoteName?: string
    ) => Promise<void>,
    relayEnvironment: any
  }
) {
  await fs.ensureDir(localPath, 0o755);
  const result = await createRepositoryMutation(relayEnvironment, {name, ownerID, visibility});
  const sourceURL = result.createRepository.repository[protocol === 'ssh' ? 'sshUrl' : 'url'];
  await clone(sourceURL, localPath, sourceRemoteName);
}

export async function publishRepository(
  { ownerID, name, visibility, protocol, sourceRemoteName }: PublishDialogParams,
  { repository, relayEnvironment }: { repository: Repository, relayEnvironment: any },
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
    throw new Error('Unable to determine the desired default branch from the repository');
  }

  const result = await createRepositoryMutation(
    relayEnvironment,
    { name, ownerID, visibility }
  );
  const sourceURL = result.createRepository.repository[protocol === 'ssh' ? 'sshUrl' : 'url'];
  const remote = await repository.addRemote(sourceRemoteName, sourceURL);

  if (!wasEmpty) {
    await repository.push(
      defaultBranchName,
      { remote, setUpstream: true }
    );
  }
}

interface CreateDialogProps {
  // Model
  loginModel: GithubLoginModel;
  request: unknown;
  error?: GitError;
  inProgress: boolean;

  // Atom environment
  config: Config;
  commands: CommandRegistry;
  workspace: Workspace;
  currentWindow: ReturnType<typeof atom.getCurrentWindow>;
}

export default function CreateDialog (props: CreateDialogProps) {

  return (
    <CreateDialogContainer {...props} />
  );
}
