import js from '@eslint/js';
import simpleImportSort from 'eslint-plugin-simple-import-sort';
import unusedImports from 'eslint-plugin-unused-imports';
import solid from 'eslint-plugin-solid/configs/typescript';
import tseslint from 'typescript-eslint';
import prettierRecommended from 'eslint-plugin-prettier/recommended';

export default tseslint.config(
  { ignores: ['dist/**'] },

  js.configs.recommended,
  tseslint.configs.recommended,
  solid,

  {
    files: ['**/*.{js,jsx,ts,tsx}'],
    plugins: {
      'simple-import-sort': simpleImportSort,
      'unused-imports': unusedImports
    },
    rules: {
      // TypeScript already checks for undefined names, and Pulsar provides
      // globals (`atom`) that ESLint doesn't know about.
      'no-undef': 'off',
      // The `const` people are a cult.
      'prefer-const': 'off',

      // Replaced by the two rules below.
      '@typescript-eslint/no-unused-vars': 'off',

      // Autofixable: `--fix` deletes unused import specifiers (and empty imports).
      'unused-imports/no-unused-imports': 'warn',

      // Same behavior as your current no-unused-vars settings, no autofix.
      'unused-imports/no-unused-vars': [
        'warn',
        {
          vars: 'all',
          varsIgnorePattern: '^_',
          args: 'after-used',
          argsIgnorePattern: '^_',
          caughtErrors: 'none'
        }
      ],

      // Not pedantic about types in a codebase that's mid-port.
      '@typescript-eslint/no-explicit-any': 'off',
      '@typescript-eslint/no-non-null-assertion': 'off',
      '@typescript-eslint/ban-ts-comment': [
        'warn',
        { 'ts-ignore': 'allow-with-description' }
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
  },

  // last: turns off conflicting rules, adds prettier/prettier
  prettierRecommended
);
