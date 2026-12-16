// https://docs.expo.dev/guides/using-eslint/

const { defineConfig } = require('eslint/config');
const expo = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expo,

  {
    settings: {
      'import/resolver': {
        typescript: {
          project: './tsconfig.json',
        },
      },
    },
  },

  {
    ignores: ['dist/*', 'node_modules/*', '.expo/*'],
  },
]);