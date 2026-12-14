import js from '@eslint/js';
import globals from 'globals';

/**
 * 前端 lint：只抓「会真出错」的规则，不引入任何风格规则。
 *
 * 项目原本没有任何前端静态检查，只有 build 成功和 npm audit。构建能过不代表
 * 运行时不炸——未定义变量、重复分支、不可达代码这类问题只有 lint/测试能抓。
 * 为了不让一次引入就把 170 个测试的绿灯变成红灯，规则集刻意收窄到：
 *   - no-undef / no-redeclare / no-dupe-*      → 运行时会直接抛错
 *   - no-unreachable / no-constant-condition    → 逻辑写死
 *   - no-unused-vars（不查函数参数，交互回调常有意留参）
 * 风格类（缩进、引号、分号）一律不开，避免整仓 reformat。
 */
export default [
  {
    ignores: ['dist/**', 'node_modules/**', 'src/**/*.test.js'],
  },
  {
    files: ['src/**/*.js'],
    languageOptions: {
      ecmaVersion: 2023,
      sourceType: 'module',
      globals: {
        ...globals.browser,
        // Tauri / PWA / 项目里显式挂到 window 的宿主接口
        __TAURI__: 'readonly',
        __TAURI_INTERNALS__: 'readonly',
        // vite 的 define 构建期常量（vite.config.js 里注入），源码里靠 typeof 判断
        __API_BASE__: 'readonly',
      },
    },
    rules: {
      ...js.configs.recommended.rules,
      // 未使用变量记 warning：它不会让页面崩，但新增一个就该有人管。
      // 真正的门槛是 no-undef —— 那是运行到就 ReferenceError 的炸弹
      // （这次一开 lint 就抓到 12 个：isPublicDemoTarget / friendlyError /
      //  updateThemeIcon / renderScanHistory 等，全是裸调未定义函数）。
      'no-unused-vars': ['warn', { args: 'none', varsIgnorePattern: '^_', caughtErrors: 'none' }],
      'no-empty': ['error', { allowEmptyCatch: true }],
      'no-useless-escape': 'warn',
      'no-prototype-builtins': 'warn',
      'no-control-regex': 'off',
      'no-cond-assign': ['error', 'except-parens'],
      'no-constant-condition': ['error', { checkLoops: false }],
    },
  },
  {
    // 测试文件用 vitest 的 describe/it/expect，不套用浏览器全局
    files: ['src/**/*.test.js'],
    languageOptions: {
      ecmaVersion: 2023,
      sourceType: 'module',
      globals: { ...globals.node },
    },
  },
];
