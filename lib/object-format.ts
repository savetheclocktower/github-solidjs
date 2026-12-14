import os from 'os';

import CompositeGitStrategy from './composite-git-strategy';

/** A git repository's hash algorithm, as `git init --object-format` names it. */
export type ObjectFormat = 'sha1' | 'sha256';

export const OBJECT_FORMATS: readonly ObjectFormat[] = ['sha1', 'sha256'];

export function isObjectFormat(value: unknown): value is ObjectFormat {
  return OBJECT_FORMATS.includes(value as ObjectFormat);
}

/**
 * The hash algorithm a bare `git init` would use: `GIT_DEFAULT_HASH` if set,
 * otherwise the `init.defaultObjectFormat` config setting, otherwise SHA-1.
 * (Git gives the environment variable precedence over the setting.)
 */
export async function getDefaultObjectFormat(): Promise<ObjectFormat> {
  const fromEnv = process.env.GIT_DEFAULT_HASH;
  if (isObjectFormat(fromEnv)) return fromEnv;

  try {
    // Git needs a directory to run in, and refuses a null one. Outside a
    // repository, `git config` reads only the global and system settings.
    const configured = await CompositeGitStrategy.create(
      os.homedir()
    ).getConfig('init.defaultObjectFormat');
    if (isObjectFormat(configured)) return configured;
  } catch {
    // Can't read the config; fall back to git's built-in default.
  }
  return 'sha1';
}
