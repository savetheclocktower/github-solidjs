import babel from '@rollup/plugin-babel';
import commonjs from '@rollup/plugin-commonjs';
import json from '@rollup/plugin-json';
import nodeResolve from '@rollup/plugin-node-resolve';
import typescript from '@rollup/plugin-typescript';
import { globSync } from 'glob';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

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
    '@electron-remote',
    'atom',
    'dugite',
    'electron',
    'keytar',
    'superstring',
    'what-the-diff',
    'what-the-status',
    'whats-my-line'
  ],
  plugins: [
    nodeResolve({
      extensions: ['.js', '.jsx', '.json', '.ts', '.tsx'],
      browser: true,
      preferBuiltins: true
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
      exclude: 'node_modules/**',
      presets: ['solid']
    })
  ]
};
