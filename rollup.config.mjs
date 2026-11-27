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

let specObject = Object.fromEntries(
  globSync('spec/**/*.{ts,tsx}', { ignore: 'spec/**/*.d.ts' }).map((file) => {
    // This removes `src/` as well as the file extension from each
    // file, so e.g. src/nested/foo.js becomes nested/foo
    // file,
    let name = file.slice(0, file.length - path.extname(file).length);
    // This expands the relative paths to absolute paths, so e.g.
    // src/nested/foo becomes /project/src/nested/foo.js
    let filePath = fileURLToPath(new URL(file, import.meta.url));

    return [name, filePath];
  })
);

let libObject = Object.fromEntries(
  globSync('lib/**/*.{ts,tsx}', { ignore: 'lib/**/*.d.ts' }).map((file) => {
    // The name of the input; `lib/foo/bar.js` becomes `lib/foo/bar`.
    let name = file.slice(0, file.length - path.extname(file).length);

    // The absolute path of the input; `lib/foo/bar.js becomes
    // `/full/path/to/lib/foo/bar.js`.
    let filePath = fileURLToPath(new URL(file, import.meta.url));
    return [name, filePath];
  })
);

export default {
  input: {
    ...libObject,
    ...specObject
  },
  output: {
    dir: 'dist',
    format: 'cjs',
    entryFileNames: '[name].js',
    // Disable chunk IDs; we don't need them for cache-busting and they just
    // litter up the `dist` folder with old versions.
    chunkFileNames: '[name].js'
  },
  external: [
    '@electron/remote',
    'atom',
    'dugite',
    'electron',
    'keytar',
    '@pulsar-edit/superstring',
    'what-the-diff',
    'what-the-status',
    '@pulsar-edit/whats-my-line'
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

    removeStaleOutputs()
  ]
};
