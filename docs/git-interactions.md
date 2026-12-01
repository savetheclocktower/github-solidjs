# Git interactions

The classes involved in running `git`, and what kind of behavior to find in each. Adapted from the original `github` package’s `docs/git-interactions.md` and updated for this port.

The package runs `git` as a subprocess through [dugite](https://github.com/desktop/dugite), which bundles a minimal git distribution built from git’s main source tree. That keeps behavior consistent with native git and means users don’t need git installed, at the cost of a larger download.

## Running commands in a worker

Spawning a subprocess from an Electron process blocks the event loop while memory pages are copied into the new process, even with the asynchronous `child_process` APIs. With many commands, that shows up as stuttering in the UI.

So commands run in a separate Node process: [`GitWorker`](../lib/git-worker.ts) forks [`worker/node-worker.js`](../worker/node-worker.js) on first use and sends it requests over IPC. Results include timings for spawning, running, and IPC.

* If the worker exits unexpectedly, the commands it was running are rejected, not retried, because a write like `commit` may already have happened. A new worker starts on the next request.
* If the worker can’t start, or crashes too often (more than three times in a minute), it’s marked unavailable and commands run in Pulsar’s own process instead.
* Set `ATOM_GITHUB_INLINE_GIT_EXEC` to skip the worker entirely and always run `git` in-process.

The original package used a hidden Electron renderer process for this (`WorkerManager`), which restarted itself when spawns got slow. See [`NOTES.md`](../NOTES.md) for why that was replaced.

## `GitShellOutStrategy`

[`GitShellOutStrategy`](../lib/git-shell-out-strategy.ts) builds the commands and arguments passed to `git`. Its methods are low-level: each runs a single `git` command and returns its output with minimal parsing, as plain objects and strings.

* **Concurrency.** An [`AsyncQueue`](../lib/async-queue.tsx) manages commands: those that lock the git index (writes) run one at a time, while reads may run in parallel.
* **Configuration overrides.** Arguments like `-c color.diff=false` and `-c color.status=false` are injected to override user configuration that would break parsing of git’s output, and to install the package’s credential and GPG handlers (below).
* **Diagnostics.** With the “Git diagnostics” setting on, every command is logged to the developer console with its input, output, and exit code. See [`troubleshooting.md`](./troubleshooting.md).

[`CompositeGitStrategy`](../lib/composite-git-strategy.ts) is a remnant of an abandoned experiment with libgit2; see [`design-decisions.md`](./design-decisions.md#libgit2-was-tried-and-abandoned).

## Credentials: `GitPromptServer`

When `git` needs a password, an SSH passphrase, or a GPG passphrase, the package answers through a [`GitTempDir`](../lib/git-temp-dir.ts) and a [`GitPromptServer`](../lib/git-prompt-server.ts):

1. A temporary directory is created.
2. The helper scripts in [`bin/`](../bin) are copied into it and, except on Windows, made executable. They’re `/bin/sh` scripts that run their JavaScript counterparts with Pulsar’s Electron binary acting as Node (`ELECTRON_RUN_AS_NODE=1`).
3. A UNIX domain socket (or named pipe, on Windows) is created in the temporary directory, and the prompt server listens on it.
   * UNIX socket paths are limited to about 107 characters, so the temporary directory’s path must be short enough.
4. `git` is spawned, configured to use the copied scripts:
   * **HTTPS:** `-c credential.helper=…` makes `git-credential-atom` the highest-priority [credential helper](https://git-scm.com/docs/git-credential). It tries, in order:
     1. any credential helpers configured in the system’s git (dugite’s bundled git doesn’t read the system configuration on its own, and some systems are set up to use the OS keychain);
     2. a package-specific entry in the OS keychain, which is where your token lives once you’ve logged in to the GitHub tab;
     3. asking the prompt server, which shows a dialog in Pulsar.

     If git accepts the credential and you chose to remember it, it’s saved to the keychain; if git rejects it, it’s removed from the keychain.
   * **SSH:** `SSH_ASKPASS` and `GIT_ASKPASS` point to `git-askpass-atom`, and `DISPLAY` is set to something non-empty so that `ssh` respects `SSH_ASKPASS`. The script tries the system’s askpass program first, then the prompt server.
     * On Linux, `GIT_SSH_COMMAND` is set to `linux-ssh-wrapper.sh`, which runs `ssh` in a new process group. Otherwise `ssh` ignores `SSH_ASKPASS` and prompts on the terminal Pulsar was launched from.
   * **GPG:** `-c gpg.program=…` points to `gpg-wrapper.sh`, which tries to supply the passphrase with `--passphrase-fd`. Recent versions of GPG ignore that option (they go through `gpg-agent` and pinentry instead), so in practice a native pinentry program is often needed.

## `Repository` and its states

[`Repository`](../lib/models/repository.ts) is the model most of the UI uses to work with a git repository.

A repository is always in one of several states. Created with a path, it starts out **loading**, then becomes **present** if a `.git` directory is found, or **empty** otherwise. Without a path it’s **absent**. An empty repository can move to **initializing** or **cloning**. See the [repository states README](../lib/models/repository-states/README.md) for the full diagram.

`Repository` passes most method calls to its current state object. This isn’t automatic: there’s an explicit `DELEGATES` list in `repository.ts`, which must be updated when adding a method. `Repository` implements a few things itself:

* composite operations that chain several single-command operations, and
* aliases that interpret a single command’s result in different ways.

### `State`

[`State`](../lib/models/repository-states/state.ts) is the base class of every state. It implements every state method as a no-op returning a suitable empty value or null object. That lets UI code ask any repository for data, whether or not an actual repository exists. When adding git functionality, add a null version of the method here so it works on loading, empty, and absent repositories.

### `Present` and the cache

[`Present`](../lib/models/repository-states/present.ts) represents a repository that’s actually there. It has methods for every primitive git operation, implemented with the git strategy, and communicates in model objects like `Branch`, `Commit`, and `MultiFilePatch`.

`Present` caches the results of commands that read state, and selectively invalidates cache entries after writes, or when it sees changes inside `.git` on disk.

To cache a read, find or add a key in the `Keys` structure in [`cache/keys.ts`](../lib/models/repository-states/cache/keys.ts). A `CacheKey` can belong to groups, and a `GroupKey` invalidates every key in its group at once:

```ts
export const Keys = {
  // A single key that doesn’t depend on input.
  remotes: new CacheKey('remotes'),

  config: {
    _optKey: (options: { local?: boolean }) => (options.local ? 'l' : ''),

    // A key built from the method’s arguments, belonging to two groups.
    oneWith: (setting: string, options: any) => {
      const optKey = Keys.config._optKey(options);
      return new CacheKey(`config:${optKey}:${setting}`, [
        'config',
        `config:${optKey}`
      ]);
    },

    // Every key a change to `setting` could affect.
    eachWithSetting: (setting: string) => [
      Keys.config.oneWith(setting, { local: true }),
      Keys.config.oneWith(setting, { local: false })
    ],

    // Invalidates every key in the `config` group.
    all: new GroupKey('config')
  }
  // …
};
```

Then read through the cache with `this.cache.getOrSet(key, fetch)`:

```ts
getConfig(option: string, { local = false }: GitMethodOptions['getConfig'] = {}) {
  return this.cache.getOrSet(Keys.config.oneWith(option, { local }), () => {
    return this.git().getConfig(option, { local });
  });
}
```

Wrap anything that changes state in `this.invalidate(keys, operation)`:

```ts
setConfig(setting: string, value: string, options: GitMethodOptions['setConfig'] = {}) {
  return this.invalidate(
    () => Keys.config.eachWithSetting(setting),
    () => this.git().setConfig(setting, value, options),
    { globally: options.global }
  );
}
```

So that changes made outside the package (in a terminal, say) show up too, add matching invalidation to `Present#observeFilesystemChange`.
