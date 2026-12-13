import babel from '@rollup/plugin-babel';
import commonjs from '@rollup/plugin-commonjs';
import json from '@rollup/plugin-json';
import nodeResolve from '@rollup/plugin-node-resolve';
import typescript from '@rollup/plugin-typescript';
import { globSync } from 'glob';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as fs from 'fs';

// Rollup never deletes outputs whose source is gone, and `dist/` is committed,
// so remove any built file this build didn't produce. Runs after every write,
// including each `rollup -w` rebuild.
function removeStaleOutputs({ dryRun = false } = {}) {
  return {
    name: 'remove-stale-outputs',
    writeBundle(options, bundle) {
      let outDir = path.resolve(options.dir);
      let produced = new Set(
        Object.keys(bundle).map((fileName) => path.join(outDir, fileName))
      );
      let walk = (dir) =>
        fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
          let full = path.join(dir, entry.name);
          return entry.isDirectory() ? walk(full) : [full];
        });
      for (let file of walk(outDir)) {
        if (!/\.(js|d\.ts|map)$/.test(file) || produced.has(file)) continue;
        // Keep the output of any source that still exists, in case this build
        // didn't know about it (e.g., a watcher started before it was added).
        if (hasSource(path.relative(outDir, file))) continue;
        if (dryRun) {
          this.warn(
            `would remove stale output: ${path.relative(outDir, file)}`
          );
        } else {
          fs.rmSync(file);
        }
      }
    }
  };
}

/**
 * Every source file in `lib/` and `spec/`, as Rollup inputs: each name (the
 * path without its extension, e.g. `lib/foo/bar`) maps to its absolute path.
 */
function collectInputs() {
  return Object.fromEntries(
    ['lib', 'spec'].flatMap((dir) =>
      globSync(`${dir}/**/*.{ts,tsx}`, { ignore: `${dir}/**/*.d.ts` }).map(
        (file) => [
          file.slice(0, file.length - path.extname(file).length),
          fileURLToPath(new URL(file, import.meta.url))
        ]
      )
    )
  );
}

/**
 * Whether a file in `dist/` (given relative to it, like `lib/foo/bar.js` or
 * `lib/foo/bar.d.ts`) is built from a source file that still exists.
 */
function hasSource(outputPath) {
  let name = outputPath.replace(/(\.d\.ts|\.js)(\.map)?$/, '');
  if (!/^(lib|spec)\//.test(name)) return false;
  return ['.ts', '.tsx'].some((ext) =>
    fs.existsSync(fileURLToPath(new URL(name + ext, import.meta.url)))
  );
}

// The input list is read once, when this config loads, and `rollup -w` never
// reloads it. So at the start of every build (including each watch rebuild),
// look for source files added since, and build them too. (A new file is
// picked up at the next rebuild; creating it doesn't trigger one by itself.)
function discoverNewInputs() {
  return {
    name: 'discover-new-inputs',
    buildStart(options) {
      let known = new Set(Object.values(options.input));
      for (let [name, id] of Object.entries(collectInputs())) {
        if (!known.has(id)) this.emitFile({ type: 'chunk', id, name });
      }
    }
  };
}

export default {
  input: collectInputs(),
  output: {
    dir: 'dist',
    format: 'cjs',
    entryFileNames: '[name].js',
    // Disable chunk IDs; we don't need them for cache-busting and they just
    // litter up the `dist` folder with old versions.
    chunkFileNames: '[name].js',
    // Always give `package.json` a chunk of its own. Otherwise Rollup moves it
    // (and `lib/package-config`'s code with it) into a shared chunk only when
    // a second module imports it, and every importer's `require` path flips.
    manualChunks(id) {
      if (id === fileURLToPath(new URL('package.json', import.meta.url))) {
        return 'package-json';
      }
    }
  },
  external: [
    '@electron/remote',
    'atom',
    'dugite',
    'electron',
    'keytar',
    '@pulsar-edit/superstring',
    'what-the-diff',
    '@pulsar-edit/what-the-status',
    '@pulsar-edit/whats-my-line',
    // Never used, but referenced. Added here to suppress warnings from Rollup.
    '@solidjs/router'
  ],
  plugins: [
    nodeResolve({
      extensions: ['.js', '.jsx', '.json', '.ts', '.tsx'],
      browser: true,
      preferBuiltins: true,
      // Solid libraries' JSX sources, so that the babel step below compiles
      // them without event delegation. Their prebuilt output delegates
      // `keydown` to `document`, where Pulsar's keymap listener swallows it
      // first.
      exportConditions: ['solid']
    }),

    json(),
    commonjs(),

    typescript({
      jsx: 'preserve',
      declaration: true,
      exclude: ['node_modules/**']
    }),

    babel({
      extensions: ['.js', '.jsx', '.ts', '.tsx'],
      babelHelpers: 'bundled',
      // Skip node_modules, except Solid libraries' JSX sources (see above).
      exclude: /node_modules\/.*(?<!\.jsx)$/,
      // We need to disable event delegation because we can't guarantee we'll
      // be the only copy of Solid in the environment. If there are (e.g.)
      // three copies, each one registers a listener on `document`, and each
      // event listener attached under Solid's machinery will be invoked three
      // times.
      //
      // Disabling event delegation makes it so that event listeners are
      // attached directly on the nodes in question. Event delegation is still
      // possible — it just needs to be done manually.
      presets: [['solid', { delegateEvents: false }]]
    }),

    discoverNewInputs(),
    removeStaleOutputs()
  ]
};
