import js from '@eslint/js'
import reactHooks from 'eslint-plugin-react-hooks'
import tseslint from 'typescript-eslint'

export default tseslint.config(
  // scripts/figma_draw_world.js is pasted into the Figma plugin runtime, not part of the app.
  { ignores: ['dist', 'scripts/figma_draw_world.js'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    rules: { 'no-eval': 'error', 'no-implied-eval': 'error', 'no-new-func': 'error' },
  },
  { files: ['src/**/*.tsx'], ...reactHooks.configs.flat.recommended },
  {
    // The engine must stay pure: deterministic, no DOM, no React, no wall clock.
    files: ['src/engine/**/*.ts'],
    rules: {
      'no-restricted-globals': ['error', 'window', 'document', 'localStorage', 'performance', 'Date'],
      'no-restricted-properties': ['error', { object: 'Math', property: 'random' }],
      'no-restricted-imports': ['error', { patterns: ['react', 'react-dom', 'zustand', '**/ui/*', '**/render/*', '**/store/*'] }],
    },
  },
)
