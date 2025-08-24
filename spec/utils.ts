export async function wait(ms: number) {
  return new Promise<void>((r) => setTimeout(r, ms));
}

export async function waitFor(
  condition: () => boolean,
  timeout: number = 5000,
  interval: number = 50
) {
  let start = Date.now();
  while (!condition()) {
    await wait(interval);
    if (Date.now() - start > timeout) {
      throw new Error(`Timeout waiting for condition`);
    }
  }
}
