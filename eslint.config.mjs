import js from '@eslint/js';

export default [
  js.configs.recommended,
  {
    files: ['tests/js/**/*.js'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'commonjs',
      globals: {
        require: 'readonly',
        module: 'readonly',
        exports: 'readonly',
        __dirname: 'readonly',
        process: 'readonly',
        Buffer: 'readonly',
        setImmediate: 'readonly',
        clearImmediate: 'readonly'
      }
    },
    rules: {
      // The first rollout establishes correctness checks without hiding legacy
      // unused-variable debt; that rule will be enabled in a later cleanup.
      'no-unused-vars': 'off'
    }
  }
];
