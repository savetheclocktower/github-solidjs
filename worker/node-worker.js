// The git worker: a plain Node process that runs `git` commands on behalf of
// the package, so that spawning them doesn't block Pulsar's UI thread.
//
// Started by `lib/git-worker.ts` via `child_process.fork` with
// `ELECTRON_RUN_AS_NODE=1`. This file is not bundled; it runs as-is, and it
// resolves `dugite` and `tree-kill` from the package's own `node_modules`.
//
// Protocol (all messages go over the `fork` IPC channel):
//
//   parent → worker
//     { type: 'git-exec', id, args, workingDir, options }
//     { type: 'git-cancel', id }
//
//   worker → parent
//     { type: 'git-data', id, result: { stdout, stderr, exitCode, timing } }
//     { type: 'git-error', id, error: { message, stack, code, signal, stdout, stderr } }
//     { type: 'git-cancelled', id }
//     { type: 'log', level, args }

/* eslint-disable @typescript-eslint/no-require-imports --
   This file runs unbundled, as plain CommonJS under Node. */
const { GitProcess } = require('dugite');
const treeKill = require('tree-kill');

process.title = `Pulsar git worker [PID: ${process.pid}]`;

// PIDs of running `git` processes, by operation ID, for cancellation.
let childPidsById = new Map();

function send(message) {
  // The parent may already be gone (e.g., during shutdown).
  if (process.connected) process.send(message);
}

function log(level, ...args) {
  send({ type: 'log', level, args: args.map(String) });
}

// Errors don't survive structured cloning intact; keep the parts `exec`
// inspects (`signal` in particular, which means "killed").
function serializeError(err) {
  return {
    message: err?.message ?? String(err),
    stack: err?.stack,
    code: err?.code,
    signal: err?.signal,
    stdout: err?.stdout,
    stderr: err?.stderr
  };
}

function handleExec({ id, args, workingDir, options = {} }) {
  let replied = false;
  let reply = (message) => {
    if (replied) return;
    replied = true;
    childPidsById.delete(id);
    send(message);
  };

  let execOptions = {
    ...options,
    processCallback(child) {
      childPidsById.set(id, child.pid);
      // A failure to write `stdin` doesn't reject `exec`'s promise; report it
      // so the parent isn't left waiting.
      child.stdin?.on('error', (err) => {
        reply({ type: 'git-error', id, error: serializeError(err) });
      });
    }
  };

  // `exec` spawns synchronously, so the time until it returns is the spawn
  // cost; the rest is the command itself.
  let spawnStart = performance.now();
  let promise = GitProcess.exec(args, workingDir, execOptions);
  let spawnEnd = performance.now();

  promise.then(
    ({ stdout, stderr, exitCode }) => {
      reply({
        type: 'git-data',
        id,
        result: {
          stdout,
          stderr,
          exitCode,
          timing: {
            spawnTime: spawnEnd - spawnStart,
            execTime: performance.now() - spawnEnd
          }
        }
      });
    },
    (err) => {
      reply({ type: 'git-error', id, error: serializeError(err) });
    }
  );
}

function handleCancel({ id }) {
  let pid = childPidsById.get(id);
  if (pid === undefined) {
    // Already finished (or never started); nothing to kill.
    send({ type: 'git-cancelled', id });
    return;
  }
  treeKill(pid, 'SIGTERM', (err) => {
    if (err) log('warn', `Unable to cancel git process ${pid}:`, err);
    // The killed command's own `exec` rejection (with `signal` set) is what
    // settles the operation; this just confirms the cancellation.
    send({ type: 'git-cancelled', id });
  });
}

process.on('message', (message) => {
  try {
    switch (message?.type) {
      case 'git-exec':
        handleExec(message);
        break;
      case 'git-cancel':
        handleCancel(message);
        break;
      default:
        log('error', 'Unrecognized message type:', message?.type);
    }
  } catch (err) {
    // A synchronous failure (e.g. bad arguments) still has to answer the
    // request it came with.
    if (message?.id !== undefined) {
      send({ type: 'git-error', id: message.id, error: serializeError(err) });
    }
  }
});

// The IPC channel closes when the parent exits or kills us; there's nothing
// left to do then. (This replaces the old worker's heartbeat.)
process.on('disconnect', () => {
  for (let pid of childPidsById.values()) {
    treeKill(pid, 'SIGTERM');
  }
  process.exit(0);
});
