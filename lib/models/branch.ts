const DETACHED = Symbol('detached');
const REMOTE_TRACKING = Symbol('remote-tracking');

export interface AbstractBranch {
  getName(): string;
  getShortRef(): string;
  getFullRef(): string;
  getRemoteName(): string;
  getRemoteRef(): string;
  getShortRemoteRef(): string;
  getRefSpec(action: 'PUSH' | 'PULL'): string;
  getSha(): string;
  getUpstream(): AbstractBranch;
  getPush(): AbstractBranch;
  isHead(): boolean;
  isDetached(): boolean;
  isRemoteTracking(): boolean;
  isPresent(): boolean;
  inspect(): string;
  // Allow for extra stuff to be defined on the implementer.
  // [key: string]: unknown;
}

export default class Branch implements AbstractBranch {
  name: string;
  upstream: AbstractBranch;
  push: AbstractBranch;
  head: boolean;
  attributes: Record<symbol, any> & {
    sha?: string;
  };

  constructor(
    name: string,
    upstream: AbstractBranch = NULL_BRANCH,
    push: AbstractBranch = upstream,
    head: boolean = false,
    attributes: Record<symbol | string, any> = {}
  ) {
    this.name = name;
    this.upstream = upstream;
    this.push = push;
    this.head = head;
    this.attributes = attributes;
  }

  static createDetached(describe: string) {
    return new Branch(describe, NULL_BRANCH, NULL_BRANCH, true, {
      [DETACHED]: true
    });
  }

  static createRemoteTracking(
    refName: string,
    remoteName: string | undefined | null,
    remoteRef: string | undefined | null
  ) {
    return new Branch(refName, NULL_BRANCH, NULL_BRANCH, false, {
      [REMOTE_TRACKING]: { remoteName, remoteRef }
    });
  }

  getName() {
    return this.name;
  }

  getShortRef() {
    return this.getName().replace(/^(refs\/)?((heads|remotes)\/)?/, '');
  }

  getFullRef() {
    if (this.isDetached()) {
      return '';
    }

    if (this.isRemoteTracking()) {
      if (this.name.startsWith('refs/')) {
        return this.name;
      } else if (this.name.startsWith('remotes/')) {
        return `refs/${this.name}`;
      }
      return `refs/remotes/${this.name}`;
    }

    if (this.name.startsWith('refs/')) {
      return this.name;
    } else if (this.name.startsWith('heads/')) {
      return `refs/${this.name}`;
    } else {
      return `refs/heads/${this.name}`;
    }
  }

  getRemoteName() {
    if (!this.isRemoteTracking()) {
      return '';
    }
    return this.attributes[REMOTE_TRACKING].remoteName || '';
  }

  getRemoteRef() {
    if (!this.isRemoteTracking()) {
      return '';
    }
    return this.attributes[REMOTE_TRACKING].remoteRef || '';
  }

  getShortRemoteRef() {
    return this.getRemoteRef().replace(/^(refs\/)?((heads|remotes)\/)?/, '');
  }

  getRefSpec(action: 'PUSH' | 'PULL') {
    if (this.isRemoteTracking()) {
      return '';
    }
    const remoteBranch = action === 'PUSH' ? this.push : this.upstream;
    const remoteBranchName = remoteBranch.getShortRemoteRef();
    const localBranchName = this.getName();
    if (remoteBranchName && remoteBranchName !== localBranchName) {
      if (action === 'PUSH') {
        return `${localBranchName}:${remoteBranchName}`;
      } else if (action === 'PULL') {
        return `${remoteBranchName}:${localBranchName}`;
      }
    }
    return localBranchName;
  }

  getSha() {
    return this.attributes.sha || '';
  }

  getUpstream() {
    return this.upstream;
  }

  getPush() {
    return this.push;
  }

  isHead() {
    return this.head;
  }

  isDetached() {
    return this.attributes[DETACHED] !== undefined;
  }

  isRemoteTracking() {
    return this.attributes[REMOTE_TRACKING] !== undefined;
  }

  isPresent() {
    return true;
  }

  inspect() {
    // TODO
    return `{Branch name="${this.name}" upstream="${this.upstream.inspect()}"}`;
  }
}

export interface AbstractBranch {
  getName(): string;
  getShortRef(): string;
  getFullRef(): string;
  getRemoteName(): string;
  getRemoteRef(): string;
  getShortRemoteRef(): string;
  getRefSpec(action: 'PULL' | 'PUSH'): string;
  getSha(): string;
  getUpstream(): AbstractBranch;
  getPush(): AbstractBranch;
  isHead(): boolean;
  isDetached(): boolean;
  isRemoteTracking(): boolean;
  isPresent(): boolean;
  inspect(): string;
}

export const NULL_BRANCH = {
  getName() {
    return '';
  },

  getShortRef() {
    return '';
  },

  getFullRef() {
    return '';
  },

  getSha() {
    return '';
  },

  getUpstream() {
    return this;
  },

  getPush() {
    return this;
  },

  isHead() {
    return false;
  },

  getRemoteName() {
    return '';
  },

  getRemoteRef() {
    return '';
  },

  getShortRemoteRef() {
    return '';
  },

  isDetached() {
    return false;
  },

  isRemoteTracking() {
    return false;
  },

  isPresent() {
    return false;
  },

  getRefSpec(_action: 'PUSH' | 'PULL') {
    return '';
  },

  inspect() {
    return '{NULL_BRANCH}';
  }
} satisfies AbstractBranch;
