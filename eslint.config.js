import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([

  // ============================================================
  // Global Exclusions
  // ============================================================

  globalIgnores([
    'dist',
    'coverage',
    'node_modules',
    'src/libs/damap/**',
    '**/*.tsbuildinfo',
  ]),

  // ============================================================
  // TypeScript and React
  // ============================================================

  {
    files: ['**/*.{ts,tsx}'],

    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],

    languageOptions: {
      globals: globals.browser,
    },

    rules: {

      // ========================================================
      // Unused Variables
      // ========================================================

      'no-unused-vars': 'off',

      '@typescript-eslint/no-unused-vars': [
        'error',
        {
          args: 'all',
          argsIgnorePattern: '^_',
          varsIgnorePattern: '^_',
          caughtErrors: 'all',
          caughtErrorsIgnorePattern: '^_',
          destructuredArrayIgnorePattern: '^_',
          ignoreRestSiblings: true,
        },
      ],

      // ========================================================
      // TypeScript Safety
      // ========================================================

      '@typescript-eslint/no-explicit-any': 'error',

      '@typescript-eslint/no-non-null-assertion': 'warn',

      '@typescript-eslint/no-empty-object-type': 'error',

      '@typescript-eslint/no-unsafe-declaration-merging': 'error',

      '@typescript-eslint/no-duplicate-enum-values': 'error',

      '@typescript-eslint/no-unnecessary-type-constraint': 'error',

      '@typescript-eslint/prefer-as-const': 'error',

      '@typescript-eslint/no-inferrable-types': 'warn',

      '@typescript-eslint/no-import-type-side-effects': 'error',

      '@typescript-eslint/consistent-type-imports': [
        'error',
        {
          prefer: 'type-imports',
          fixStyle: 'inline-type-imports',
        },
      ],

      // ========================================================
      // TypeScript Error Suppression
      // ========================================================

      '@typescript-eslint/ban-ts-comment': [
        'error',
        {
          'ts-ignore': true,
          'ts-nocheck': true,
          'ts-expect-error': 'allow-with-description',
          minimumDescriptionLength: 10,
        },
      ],

      // ========================================================
      // JavaScript Quality
      // ========================================================

      'prefer-const': 'error',

      'no-var': 'error',

      'eqeqeq': ['error', 'always', { null: 'ignore' }],

      'no-debugger': 'error',

      'no-console': [
        'warn',
        {
          allow: ['warn', 'error'],
        },
      ],

      'no-alert': 'warn',

      'no-eval': 'error',

      'no-implied-eval': 'error',

      'no-new-func': 'error',

      'no-duplicate-imports': [
        'error',
        {
          allowSeparateTypeImports: true,
        },
      ],

      'no-useless-return': 'warn',

      'no-useless-rename': 'error',

      'no-unneeded-ternary': 'warn',

      'no-param-reassign': 'warn',

      'no-throw-literal': 'error',

      'no-promise-executor-return': 'error',

      'no-async-promise-executor': 'error',

      'object-shorthand': ['error', 'always'],

      'prefer-template': 'warn',

      'prefer-object-spread': 'warn',

      'prefer-arrow-callback': 'warn',

      // ========================================================
      // React Hooks
      // ========================================================

      'react-hooks/rules-of-hooks': 'error',

      'react-hooks/exhaustive-deps': 'error',

      'react-hooks/set-state-in-effect': 'error',

      'react-hooks/set-state-in-render': 'error',

      'react-hooks/immutability': 'error',

      // ========================================================
      // React Fast Refresh
      // ========================================================

      'react-refresh/only-export-components': [
        'warn',
        {
          allowConstantExport: true,
        },
      ],
    },
  },

  // ============================================================
  // Node.js Configuration Files
  // ============================================================

  {
    files: [
      '*.config.ts',
      '*.config.js',
      '*.config.mjs',
      '*.config.cjs',
    ],

    languageOptions: {
      globals: globals.node,
    },

    rules: {
      'no-console': 'off',
    },
  },

  // ============================================================
  // Testing Environment
  // ============================================================

  {
    files: [
      '**/*.test.{ts,tsx}',
      '**/*.spec.{ts,tsx}',
      '**/__tests__/**/*.{ts,tsx}',
      'src/test/**/*.{ts,tsx}',
    ],

    languageOptions: {
      globals: {
        ...globals.browser,
        ...globals.node,
      },
    },

    rules: {
      'no-console': 'off',

      '@typescript-eslint/no-non-null-assertion': 'off',

      'react-refresh/only-export-components': 'off',
    },
  },

  // ============================================================
  // Type Declaration Files
  // ============================================================

  {
    files: ['**/*.d.ts'],

    rules: {
      '@typescript-eslint/no-unused-vars': 'off',
    },
  },
])