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
      // D-03: query keys must come from the queryKeys factory (src/lib/queryKeys.ts) —
      // no raw array-literal query keys, direct or ternary-wrapped. This is the durable
      // regression guardrail that blocks the exact drift class that once broke CI
      // (a mutation's invalidateQueries key silently diverging from the query key).
      'no-restricted-syntax': ['error',
        {
          selector: "Property[key.name='queryKey'] > ArrayExpression",
          message: 'Query keys must come from the queryKeys factory in @/lib/queryKeys — do not use array literals (D-03)',
        },
        {
          selector: "Property[key.name='queryKey'] > ConditionalExpression > ArrayExpression",
          message: 'Query keys must come from the queryKeys factory in @/lib/queryKeys — do not use array literals (D-03)',
        },
      ],
    },
  },
  {
    files: ['src/lib/queryKeys.ts'],
    rules: {
      // The factory module itself legitimately holds the raw literals — exempt it.
      'no-restricted-syntax': 'off',
    },
  },
])
