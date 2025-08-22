import babel from '@rollup/plugin-babel';
import nodeResolve from '@rollup/plugin-node-resolve';
import commonjs from '@rollup/plugin-commonjs';
import json from '@rollup/plugin-json';
import typescript from '@rollup/plugin-typescript';

export default {
  input: 'lib/index.jsx',
  output: {
    file: 'dist/bundle.js',
    format: 'cjs',
  },
  external: [
    'atom',
    'dugite',
    'electron',
    'keytar',
    'what-the-status'
  ],
  plugins: [
    nodeResolve({
      extensions: ['.js', '.jsx', '.json', '.ts', '.tsx'],
      browser: true,
      preferBuiltins: true,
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
      presets: ['solid'],
    })
  ]
};
