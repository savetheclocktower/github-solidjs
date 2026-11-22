'use strict';

async function wait(ms) {
  return new Promise(r => setTimeout(r, ms));
}
async function waitFor(condition, timeout = 5000, interval = 50) {
  let start = Date.now();
  while (!condition()) {
    await wait(interval);
    if (Date.now() - start > timeout) {
      throw new Error(`Timeout waiting for condition`);
    }
  }
}

exports.wait = wait;
exports.waitFor = waitFor;
