import babel from '@rollup/plugin-babel';
import nodeResolve from '@rollup/plugin-node-resolve';
import commonjs from '@rollup/plugin-commonjs';
import json from '@rollup/plugin-json';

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
      extensions: ['.js', '.jsx', '.json'],
      browser: true,
      preferBuiltins: true,
    }),

    json(),
    commonjs(),

    babel({
      extensions: ['.js', '.jsx'],
      babelHelpers: 'bundled',
      exclude: 'node_modules/**',
      presets: ['solid'],
    }),
  ],
};

// import withSolid from 'rollup-preset-solid';
// import commonjs from '@rollup/plugin-commonjs';
//
// export default withSolid({
//   input: 'lib/index.jsx',
//   output: {
//     file: 'dist/bundle.js',
//     format: 'cjs'
//   },
//   treeshake: false
// });
