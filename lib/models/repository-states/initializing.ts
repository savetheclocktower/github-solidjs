import Repository from '../repository';

import State, { GitMethodOptions } from './state';

/**
 * Git is asynchronously initializing a new repository in this working
 * directory.
 */
export default class Initializing extends State {
  options: GitMethodOptions['init'];

  constructor(repository: Repository, options: GitMethodOptions['init'] = {}) {
    super(repository);
    this.options = options;
  }

  async start() {
    await this.doInit(this.workdir(), this.options);

    await this.transitionTo('Loading');
  }

  showGitTabLoading() {
    return true;
  }

  async directInit(_workdir: string, options: GitMethodOptions['init'] = {}) {
    await this.git().init(options);
  }
}

State.register(Initializing);
