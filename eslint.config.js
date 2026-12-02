import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import js from '@eslint/js';
import tanstackQuery from '@tanstack/eslint-plugin-query';
import vitest from '@vitest/eslint-plugin';
import prettier from 'eslint-config-prettier';
import { createTypeScriptImportResolver } from 'eslint-import-resolver-typescript';
import checkFile from 'eslint-plugin-check-file';
import importX from 'eslint-plugin-import-x';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import react from 'eslint-plugin-react';
import reactHooks from 'eslint-plugin-react-hooks';
import testingLibrary from 'eslint-plugin-testing-library';
import unicorn from 'eslint-plugin-unicorn';
import globals from 'globals';
import tseslint from 'typescript-eslint';

const root = import.meta.dirname;
const api = './apps/api/src';
const web = './apps/web/src';
const contracts = './packages/contracts/src';

const featuresOf = (dir) => {
  const path = join(root, dir, 'features');
  return existsSync(path)
    ? readdirSync(path, { withFileTypes: true })
        .filter((entry) => entry.isDirectory())
        .map((entry) => entry.name)
    : [];
};

const featureIsolation = (src) =>
  featuresOf(src).map((feature) => ({
    target: `${src}/features/${feature}`,
    from: `${src}/features`,
    except: [`./${feature}`],
    message: 'Features never import each other. Move code used by two features to shared/.',
  }));

const layerZones = (src) => [
  { target: `${src}/features`, from: `${src}/app`, message: 'Dependencies flow shared -> features -> app.' },
  { target: `${src}/shared`, from: [`${src}/features`, `${src}/app`], message: 'shared/ never depends on features or app.' },
];

const commandQuerySplit = featuresOf(api).flatMap((feature) => [
  {
    target: `${api}/features/${feature}/commands`,
    from: `${api}/features/${feature}/queries`,
    message: 'A command handler never calls a query handler. Shared reads go in the repository.',
  },
  {
    target: `${api}/features/${feature}/queries`,
    from: `${api}/features/${feature}/commands`,
    message: 'A query never depends on a command.',
  },
]);

const sizeLimits = {
  'max-lines': ['error', { max: 150, skipBlankLines: true, skipComments: true }],
  'max-lines-per-function': ['error', { max: 80, skipBlankLines: true, skipComments: true, IIFEs: true }],
  'max-depth': ['error', 3],
  'max-params': ['error', 4],
  'max-nested-callbacks': ['error', 3],
  complexity: ['error', 12],
};

const baseSyntax = [
  { selector: 'TSEnumDeclaration', message: 'Use a union of string literals or a const array instead of an enum.' },
  { selector: 'ThrowStatement > Literal', message: 'Never throw strings. Throw an AppError subclass.' },
];

const webSyntax = [
  ...baseSyntax,
  { selector: "JSXAttribute[name.name='style']", message: 'No inline styles: use design-system classes.' },
  {
    selector: 'FunctionDeclaration[id.name=/^[A-Z]/] > ObjectPattern.params > TSTypeAnnotation > TSTypeLiteral',
    message: 'Type component props with a local Props type.',
  },
];

const noTryCatch = (where) => ({ selector: 'TryStatement', message: `${where} never use try/catch; command hooks surface error codes.` });

const nestHttpErrors = {
  name: '@nestjs/common',
  importNames: [
    'HttpException',
    'BadRequestException',
    'NotFoundException',
    'ConflictException',
    'ForbiddenException',
    'UnauthorizedException',
    'ServiceUnavailableException',
    'BadGatewayException',
    'InternalServerErrorException',
  ],
  message: 'Throw an AppError subclass from shared/errors; the error filter maps it to HTTP.',
};

const featureEntryOnly = { group: ['@/features/*/*'], message: 'Import a feature only through its index.ts.' };

const booleanPrefixes = ['is', 'has', 'can', 'should', 'was', 'will', 'did', 'needs'];

export default tseslint.config(
  {
    ignores: ['**/dist/**', '**/node_modules/**', '**/coverage/**', 'apps/api/drizzle/**', '**/*.d.ts'],
  },
  {
    linterOptions: { reportUnusedDisableDirectives: 'error' },
  },
  js.configs.recommended,
  tseslint.configs.strictTypeChecked,
  tseslint.configs.stylisticTypeChecked,
  importX.flatConfigs.recommended,
  importX.flatConfigs.typescript,
  unicorn.configs.recommended,
  {
    languageOptions: {
      parserOptions: {
        projectService: { allowDefaultProject: ['*.js', '*.mjs', 'apps/*/scripts/*.mjs'] },
        tsconfigRootDir: root,
      },
      globals: { ...globals.node },
    },
    settings: {
      'import-x/resolver-next': [
        createTypeScriptImportResolver({
          alwaysTryTypes: true,
          noWarnOnMultipleProjects: true,
          conditionNames: ['source', 'types', 'import', 'default'],
          project: ['apps/*/tsconfig.json', 'packages/*/tsconfig.json'],
        }),
      ],
    },
    plugins: { 'check-file': checkFile },
    rules: {
      eqeqeq: ['error', 'always'],
      curly: ['error', 'multi-line'],
      'no-console': 'error',
      'no-else-return': ['error', { allowElseIf: false }],
      'no-nested-ternary': 'error',
      'no-param-reassign': ['error', { props: false }],
      'no-warning-comments': 'error',
      'object-shorthand': 'error',
      'prefer-template': 'error',
      'no-restricted-syntax': ['error', ...baseSyntax],

      '@typescript-eslint/consistent-type-definitions': ['error', 'type'],
      '@typescript-eslint/consistent-type-imports': ['error', { fixStyle: 'inline-type-imports' }],
      '@typescript-eslint/no-import-type-side-effects': 'error',
      '@typescript-eslint/switch-exhaustiveness-check': 'error',
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
      '@typescript-eslint/restrict-template-expressions': ['error', { allowNumber: true }],
      '@typescript-eslint/no-extraneous-class': ['error', { allowWithDecorator: true }],
      '@typescript-eslint/no-unsafe-class-instance-assignment': 'off',
      '@typescript-eslint/naming-convention': [
        'error',
        { selector: 'typeLike', format: ['PascalCase'] },
        { selector: 'variable', modifiers: ['destructured'], format: null },
        { selector: 'variable', types: ['boolean'], format: ['PascalCase'], prefix: booleanPrefixes },
        { selector: 'variable', format: ['camelCase', 'PascalCase', 'UPPER_CASE'], leadingUnderscore: 'allow' },
        { selector: 'function', format: ['camelCase', 'PascalCase'] },
      ],

      'import-x/no-default-export': 'error',
      'import-x/no-cycle': 'error',
      'import-x/no-self-import': 'error',
      'import-x/no-useless-path-segments': 'error',
      'import-x/no-relative-packages': 'error',
      'import-x/no-duplicates': ['error', { 'prefer-inline': true }],
      'import-x/first': 'error',
      'import-x/newline-after-import': 'error',
      'import-x/order': [
        'error',
        {
          groups: ['builtin', 'external', 'internal', 'parent', 'sibling', 'index'],
          pathGroups: [
            { pattern: '@mangia/**', group: 'internal' },
            { pattern: '@/**', group: 'internal' },
          ],
          pathGroupsExcludedImportTypes: ['builtin'],
          alphabetize: { order: 'asc', caseInsensitive: true },
          'newlines-between': 'never',
        },
      ],
      'import-x/no-restricted-paths': [
        'error',
        {
          basePath: root,
          zones: [
            ...featureIsolation(api),
            ...featureIsolation(web),
            ...layerZones(api),
            ...layerZones(web),
            ...commandQuerySplit,
            { target: './apps/api', from: './apps/web', message: 'The API and the web app share code only through @mangia/contracts.' },
            { target: './apps/web', from: './apps/api', message: 'The API and the web app share code only through @mangia/contracts.' },
            { target: './packages/contracts', from: './apps', message: 'Contracts never depend on the apps.' },
          ],
        },
      ],

      'unicorn/filename-case': ['error', { case: 'kebabCase' }],
      'unicorn/prevent-abbreviations': 'off',
      'unicorn/no-null': 'off',
      'unicorn/no-array-reduce': 'off',
      'unicorn/no-array-callback-reference': 'off',
      'unicorn/no-useless-undefined': ['error', { checkArguments: false }],
      'unicorn/prefer-top-level-await': 'off',
      'unicorn/no-nested-ternary': 'off',
      'unicorn/prefer-global-this': 'off',
      'unicorn/import-style': 'off',
      'unicorn/no-array-sort': 'off',
      'unicorn/prefer-ternary': ['error', 'only-single-line'],

      'check-file/folder-naming-convention': ['error', { '{apps,packages}/*/src/**/': 'KEBAB_CASE' }],
    },
  },

  {
    files: [`${contracts.slice(2)}/**/*.ts`],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: [
                'react',
                'react-*',
                '@nestjs/*',
                'drizzle-orm',
                'drizzle-orm/*',
                'pg',
                'express',
                '@tanstack/*',
                'better-auth',
                'better-auth/*',
              ],
              message: 'Contracts hold shapes only: no database, framework or UI code.',
            },
          ],
        },
      ],
    },
  },

  {
    files: ['apps/api/src/**/*.ts'],
    rules: {
      ...sizeLimits,
      'unicorn/no-unused-array-method-return': 'off',
      'no-restricted-imports': ['error', { paths: [nestHttpErrors] }],
    },
  },
  {
    files: ['apps/api/src/shared/errors/error.filter.ts'],
    rules: { 'no-restricted-imports': 'off' },
  },
  {
    files: ['apps/api/src/features/**/*.controller.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [nestHttpErrors],
          patterns: [
            {
              group: ['drizzle-orm', 'drizzle-orm/*', 'pg', '**/shared/db/*'],
              message: 'Controllers are HTTP adapters: they never touch the database.',
            },
            {
              group: ['**/*.repository.js', '**/domain/*'],
              message: 'Controllers parse, dispatch one command or query and return its result.',
            },
          ],
        },
      ],
      'no-restricted-syntax': [
        'error',
        ...baseSyntax,
        { selector: 'TryStatement', message: 'Controllers never catch errors; the global filter maps AppError to HTTP.' },
        { selector: 'IfStatement', message: 'Controllers hold no decisions; make them in the handler.' },
      ],
    },
  },
  {
    files: ['apps/api/src/features/*/{commands,queries}/**/*.handler.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            nestHttpErrors,
            {
              name: '@nestjs/common',
              importNames: ['Controller', 'Get', 'Post', 'Put', 'Patch', 'Delete', 'Body', 'Param', 'Query', 'Req', 'Res'],
              message: 'Handlers know nothing about HTTP.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['apps/api/src/features/*/{commands,queries}/**/*.ts'],
    rules: {
      'check-file/filename-naming-convention': [
        'error',
        { 'apps/api/src/features/*/{commands,queries}/**/*.ts': '+([a-z0-9-]).handler?(.test)' },
        { ignoreMiddleExtensions: false },
      ],
    },
  },

  {
    files: ['apps/web/src/**/*.{ts,tsx}'],
    languageOptions: { globals: { ...globals.browser } },
    settings: { react: { version: 'detect' } },
    plugins: { react, 'react-hooks': reactHooks, 'jsx-a11y': jsxA11y, '@tanstack/query': tanstackQuery },
    rules: {
      ...react.configs.flat.recommended.rules,
      ...react.configs.flat['jsx-runtime'].rules,
      ...jsxA11y.flatConfigs.recommended.rules,
      ...reactHooks.configs.flat.recommended.rules,
      ...tanstackQuery.configs['flat/recommended'].rules,
      ...sizeLimits,
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'error',
      'react/prop-types': 'off',
      'jsx-a11y/no-autofocus': 'off',
      'react/no-multi-comp': ['error', { ignoreStateless: false }],
      'react/function-component-definition': ['error', { namedComponents: 'function-declaration', unnamedComponents: 'arrow-function' }],
      'react/jsx-no-useless-fragment': 'error',
      'react/self-closing-comp': 'error',
      'react/jsx-boolean-value': ['error', 'never'],
      'react/jsx-curly-brace-presence': ['error', { props: 'never', children: 'never' }],
      'react/jsx-pascal-case': 'error',
      'react/jsx-no-leaked-render': ['error', { validStrategies: ['ternary', 'coerce'] }],
      'react/no-array-index-key': 'error',
      'react/hook-use-state': 'error',
      'react/button-has-type': 'error',
      'react/no-unstable-nested-components': 'error',
      'unicorn/filename-case': ['error', { case: 'kebabCase' }],
      'no-restricted-globals': ['error', { name: 'fetch', message: 'Use the api client in shared/api.' }],
      'no-restricted-syntax': ['error', ...webSyntax],
    },
  },
  {
    files: ['apps/web/src/shared/api/api-client.ts'],
    rules: { 'no-restricted-globals': 'off' },
  },
  {
    files: ['apps/web/src/features/**/*.{ts,tsx}', 'apps/web/src/app/**/*.{ts,tsx}'],
    ignores: ['apps/web/src/features/*/index.ts'],
    rules: {
      'no-restricted-imports': ['error', { patterns: [featureEntryOnly] }],
    },
  },
  {
    files: ['apps/web/src/features/*/components/**/*.tsx'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            featureEntryOnly,
            {
              group: ['@tanstack/react-query'],
              message: 'Presentational components take props; data access belongs in routes/ containers.',
            },
            { group: ['**/api/*', '../api', '../../api/*', '@/shared/api/*'], message: 'Presentational components never call data hooks.' },
          ],
        },
      ],
      'no-restricted-syntax': ['error', ...webSyntax, noTryCatch('Components')],
    },
  },
  {
    files: ['apps/web/src/features/*/routes/**/*.tsx'],
    rules: { 'no-restricted-syntax': ['error', ...webSyntax, noTryCatch('Containers')] },
  },

  {
    files: ['**/*.test.{ts,tsx}', '**/testing/**/*.{ts,tsx}'],
    plugins: { vitest },
    rules: {
      ...vitest.configs.recommended.rules,
      'vitest/valid-expect': ['error', { maxArgs: 2 }],
      'max-lines': 'off',
      'max-lines-per-function': 'off',
      'max-nested-callbacks': 'off',
      '@typescript-eslint/no-non-null-assertion': 'off',
      '@typescript-eslint/unbound-method': 'off',
    },
  },
  {
    files: ['apps/web/src/**/*.test.tsx'],
    ...testingLibrary.configs['flat/react'],
  },
  {
    files: ['**/*.config.{js,ts}', 'eslint.config.js'],
    rules: {
      'import-x/no-default-export': 'off',
      'import-x/no-named-as-default': 'off',
      'import-x/no-named-as-default-member': 'off',
    },
  },
  {
    files: ['apps/*/scripts/**/*.mjs', 'apps/api/src/features/prices/import/*.cli.ts'],
    rules: { 'no-console': 'off', 'unicorn/no-process-exit': 'off' },
  },
  {
    files: ['**/*.{js,mjs}'],
    extends: [tseslint.configs.disableTypeChecked],
  },
  {
    files: ['apps/api/src/shared/db/schema.ts', 'apps/web/src/shared/i18n/messages/*.ts'],
    rules: { 'max-lines': 'off' },
  },
  prettier,
);
