import js from '@eslint/js';
import globals from 'globals';
export default [
  { ignores: ['dist/public/**', 'dist/assets/**', 'dist/loop.js', '.claude/**'] },
  js.configs.recommended,
  { files: ['**/*.mjs', 'server.js'], languageOptions: { globals: globals.node } },
  { files: ['dist/*.js', 'src/*.js', 'scripts/smoke.mjs'], languageOptions: { globals: globals.browser } },
];
