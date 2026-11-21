import js from '@eslint/js';
import simpleImportSort from 'eslint-plugin-simple-import-sort';
import solid from 'eslint-plugin-solid/configs/typescript';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  { ignores: ['dist/**'] },

  js.configs.recommended,
  tseslint.configs.recommended,
  solid,

  {
    files: ['**/*.{js,jsx,ts,tsx}'],
    plugins: { 'simple-import-sort': simpleImportSort },
    rules: {
      // TypeScript already checks for undefined names, and Pulsar provides
      // globals (`atom`) that ESLint doesn't know about.
      'no-undef': 'off',
      // The `const` people are a cult.
      'prefer-const': 'off',

      // Not pedantic about types in a codebase that's mid-port.
      '@typescript-eslint/no-explicit-any': 'off',
      '@typescript-eslint/no-non-null-assertion': 'off',
      '@typescript-eslint/ban-ts-comment': [
        'warn',
        { 'ts-ignore': 'allow-with-description' }
      ],
      '@typescript-eslint/no-unused-vars': [
        'warn',
        {
          argsIgnorePattern: '^_',
          varsIgnorePattern: '^_',
          caughtErrors: 'none'
        }
      ],

      'simple-import-sort/exports': 'warn',
      'simple-import-sort/imports': [
        'warn',
        {
          groups: [
            ['^\\u0000'], // side-effect imports
            ['^node:', '^@?\\w'], // packages
            ['^\\.\\./atom'],
            ['^\\.\\./models'],
            ['^\\.\\./controllers'],
            ['^\\.\\./containers'],
            ['^\\.\\.(?!/?$)', '^\\.\\./?$'], // other parent imports
            ['^\\./'] // siblings
          ]
        }
      ]
    }
  },

  {
    // Import order is significant here (mirrors .prettierignore).
    files: ['lib/models/repository-states/index.ts'],
    rules: { 'simple-import-sort/imports': 'off' }
  }
);
