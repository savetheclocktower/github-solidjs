// TODO: This feels like a convoluted way to do workers. Figure out if there's
// another way. Do we need access to the whole Electron environment, or can we
// get away with running worker tasks as pure Node processes?

// TODO: Should this stay intact? I don't know if it needs transpilation.

// const qs = require('querystring');
// const { remote, ipcRenderer: ipc } = require('electron');

const { GitProcess } = require('dugite');

/**
 * @typedef Timing
 * @property {number} execTime
 * @property {number} spawnTime
 */

// A shim over the real `console` methods so that they send log messages back
// to the renderer process instead of making us dig into their own console.
const console = {
  enabled: false,
  log(...args) {
    if (!this.enabled) return;
    emit('console:log', ['[github-worker]', ...args]);
  },
  warn(...args) {
    if (!this.enabled) return;
    emit('console:warn', ['[github-worker]', ...args]);
  },
  error(...args) {
    // Send errors whether logging is enabled or not.
    emit('console:error', ['[github-worker]', ...args]);
  }
};

/**
 * Tracks the average value over the last N entries of a series.
 */
class AverageTracker {
  sum = 0;
  values = [];

  constructor({ limit = 10 } = {}) {
    // For now this serves a dual purpose: number of values tracked AND number
    // discarded prior to starting average calculation.
    this.limit = limit;
  }

  addValue(value) {
    if (this.values.length >= this.limit) {
      const discardedValue = this.values.shift();
      this.sum -= discardedValue;
    }
    this.values.push(value);
    this.sum += value;
  }

  getAverage() {
    if (this.enoughData()) {
      return this.sum / this.limit;
    } else {
      return null;
    }
  }

  getLimit() {
    return this.limit;
  }

  /**
   * @returns {Boolean} Whether there is enough data to return a useful
   *   average.
   */
  enoughData() {
    return this.values.length === this.limit;
  }
}

const CHILD_PIDS_BY_ID = new Map();

let heartbeatResolver = null;
function handleHeartbeat () {
  if (!heartbeatResolver) {
    throw new Error('Unexpected state');
  }
  heartbeatResolver();
  heartbeatResolver = null;
}

function destroy () {
  process.exit(1);
}

async function heartbeat () {
  if (heartbeatResolver) {
    // We never received a reply from the last heartbeat! The parent process
    // has probably crashed.
    destroy();
  }
  return new Promise((resolve) => {
    heartbeatResolver = resolve;
    emit('git-heartbeat');
  });
}

// Initiate a heartbeat every 5 seconds. If we don't hear back from the
// renderer after 5 seconds, it's exited or crashed, and we should terminate
// ourselves.
setInterval(heartbeat, 5000);

async function handleMessage (message) {
  let { id, event: eventName = null, params } = JSON.parse(message);
  switch (eventName) {
    case 'git-heartbeat': {
      handleHeartbeat(message);
      break;
    }
    case 'git-exec': {
      let { args, workingDir, options: rawOptions } = params;
      if (args) {
        setCommand(`git ${args.join(' ')}`);
      }

      let options = {
        ...rawOptions,
        processCallback (child) {
          CHILD_PIDS_BY_ID.set(id, child.pid);
          child.on('error', err => {
            emit('git-reply', { id, error: err });
          });

          child.stdin.on('error', err => {
            emit('git-reply', { id, error: err });
          });
        }
      };

      let spawnStart = performance.now();

      let reply;
      try {
        let result = GitProcess.exec(args, workingDir, options);
        let { stdout, stderr, exitCode } = result;
        reply = {
          type: 'git-data',
          data: {
            id,
            average: averageTracker.getAverage(),
            results: { stdout, stderr, exitCode, timing }
          }
        };
      } catch (err) {
        reply = {
          type: 'git-data',
          data: {
            id,
            average: averageTracker.getAverage(),
            results: {
              stdout: err.stdout,
              stderr: err.stderr,
              exitCode: err.code,
              signal: err.signal,
              timing
            }
          }
        };
      } finally {
        reply.results.timing = {
          spawnTime: spawnEnd - spawnStart,
          execTime: performance.now() - spawnEnd
        };
        CHILD_PIDS_BY_ID.delete(id);
        emit('git-reply', reply);
      }

      let spawnEnd = performance.now();
      averageTracker.addValue(spawnEnd - spawnStart);

      if (averageTracker.enoughData() && averageTracker.getAverage() > 20) {
        emit('git-reply', { type: 'slow-spawns' });
      }
      break;
    }
    case 'git-cancel': {
      let childPid = CHILD_PIDS_BY_ID.get(id);
      if (childPid === undefined) break;

      require('tree-kill')(childPid, 'SIGINT', () => {
        emit('git-reply', {
          type: 'git-cancelled',
          data: { id, childPid }
        });
      });
      CHILD_PIDS_BY_ID.delete(id);
      break;
    }
    default:
      throw new Error(`Could not identify message type: ${type}`);
  }
}

let lastCommand = '';
function setCommand (text) {
  lastCommand = text;
}

let args = process.argv.slice(2);

let operationCountLimit = Number(args[0]);
let channelName = args[1];

const averageTracker = new AverageTracker({ limit: operationCountLimit });

function run() {
  // Run a no-op on an interval just to keep the task alive.
  setInterval(() => {}, 10000);
  console.log('[github] worker starting');
  process.on('message', handleMessage);
  emit('ready');
}

process.title = `Pulsar Git worker [PID: ${process.pid}]`;

module.exports = run;
