import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
    },
    rules: {
      // Allow _-prefixed vars as intentionally unused (e.g. destructuring to omit keys)
      '@typescript-eslint/no-unused-vars': ['error', {
        varsIgnorePattern: '^_',
        argsIgnorePattern: '^_',
        destructuredArrayIgnorePattern: '^_',
        ignoreRestSiblings: true,
      }],
      // React Compiler rules (react-hooks v7) flag the dialog reset pattern
      // (useEffect with setState when `open` changes) which is the canonical pattern
      // in this codebase per CLAUDE.md. These are not errors here.
      'react-hooks/set-state-in-effect': 'off',
      'react-hooks/refs': 'off',
      // TanStack Table and React Hook Form are known React Compiler-incompatible libraries.
      // The compiler already skips memoizing these components automatically — nothing to fix.
      'react-hooks/incompatible-library': 'off',
    },
  },
])
