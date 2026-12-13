/**
 * Style Dictionary — Alpha Design Tokens
 *
 * 生成三个独立的 CSS 文件以支持 light/dark 主题切换：
 *
 *   dist/css/base.css         → 非主题 token（原始色值、spacing、
 *                                border-radius、border-width、size、typography）
 *                               挂在 :root 下
 *   dist/css/theme-light.css  → semantic.light.*，去掉 "semantic-light-"
 *                               前缀，挂在 :root, [data-theme="light"]
 *   dist/css/theme-dark.css   → semantic.dark.*，去掉 "semantic-dark-"
 *                               前缀，挂在 [data-theme="dark"]
 *
 * 三个 CSS 文件互不依赖，需按 base → theme-light → theme-dark 顺序分别引入；
 * 不生成 dist/css/tokens.css 汇总入口。
 *
 *   dist/ts/tokens.js         → ES Module 默认导出对象（package.json 的
 *                               main / exports["."].default 指向此处）
 *   dist/ts/tokens.ts         → 带类型的 JS 对象（全部 token）
 *   dist/ts/tokens.d.ts       → TypeScript 类型声明
 *   dist/scss/_tokens.scss、dist/scss/_tokens-map.scss → SCSS 变量与深层 map
 *   dist/json/tokens.json、dist/json/tokens-nested.json → 已解析值的扁平/嵌套 JSON
 *
 * 规则：组件消费 var(--button-primary-default)，绝不消费
 * var(--color-brand-blue-600)。主题切换通过
 * <html data-theme="light|dark"> 完成。
 */

import StyleDictionary from 'style-dictionary';

// 自定义格式：可选择在不同于 :root 的选择器下生成 CSS vars，
// 并可选择去掉变量名前缀。排版复合值（typescale.*）会被跳过，
// 因为它们不适合作为单个 CSS var —— 请改用 @alpha/tokens (TS) 消费。
StyleDictionary.registerFormat({
  name: 'css/themed-variables',
  format: ({ dictionary, options = {} }) => {
    const { selector = ':root', stripPrefix = '' } = options;
    const lines = dictionary.allTokens
      .filter((token) => {
        const value = token.$value ?? token.value;
        return typeof value === 'string' || typeof value === 'number';
      })
      .map((token) => {
        let name = token.name;
        if (stripPrefix && name.startsWith(stripPrefix)) {
          name = name.slice(stripPrefix.length);
        }
        const value = token.$value ?? token.value;
        return `  --${name}: ${value};`;
      });
    return `${selector} {\n${lines.join('\n')}\n}\n`;
  }
});

const notSemantic = (token) => token.path[0] !== 'semantic';
const lightSemantic = (token) => token.path[0] === 'semantic' && token.path[1] === 'light';
const darkSemantic = (token) => token.path[0] === 'semantic' && token.path[1] === 'dark';

export default {
  source: ['./design-tokens.json'],

  platforms: {
    'css-base': {
      transformGroup: 'css',
      buildPath: './dist/css/',
      files: [
        {
          destination: 'base.css',
          format: 'css/themed-variables',
          filter: notSemantic,
          options: { selector: ':root' }
        }
      ]
    },

    'css-light': {
      transformGroup: 'css',
      buildPath: './dist/css/',
      files: [
        {
          destination: 'theme-light.css',
          format: 'css/themed-variables',
          filter: lightSemantic,
          options: {
            selector: ':root,\n[data-theme="light"]',
            stripPrefix: 'semantic-light-'
          }
        }
      ]
    },

    'css-dark': {
      transformGroup: 'css',
      buildPath: './dist/css/',
      files: [
        {
          destination: 'theme-dark.css',
          format: 'css/themed-variables',
          filter: darkSemantic,
          options: {
            selector: '[data-theme="dark"]',
            stripPrefix: 'semantic-dark-'
          }
        }
      ]
    },

    scss: {
      transformGroup: 'scss',
      buildPath: './dist/scss/',
      files: [
        { destination: '_tokens.scss',     format: 'scss/variables' },
        { destination: '_tokens-map.scss', format: 'scss/map-deep' }
      ]
    },

    ts: {
      transformGroup: 'js',
      buildPath: './dist/ts/',
      files: [
        { destination: 'tokens.ts',   format: 'javascript/es6' },
        { destination: 'tokens.js',   format: 'javascript/es6' },
        { destination: 'tokens.d.ts', format: 'typescript/es6-declarations' }
      ]
    },

    json: {
      transformGroup: 'js',
      buildPath: './dist/json/',
      files: [
        { destination: 'tokens.json',        format: 'json/flat' },
        { destination: 'tokens-nested.json', format: 'json/nested' }
      ]
    }
  }
};
