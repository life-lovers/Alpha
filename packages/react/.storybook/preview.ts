import type { Preview } from '@storybook/react';
import { withThemeByDataAttribute } from '@storybook/addon-themes';

// 引入基础令牌与明暗两套主题
import '@alpha/tokens/css/base.css';
import '@alpha/tokens/css/theme-light.css';
import '@alpha/tokens/css/theme-dark.css';

import './preview.css';

const preview: Preview = {
  parameters: {
    controls: {
      matchers: { color: /(background|color)$/i, date: /Date$/i }
    },
    backgrounds: { disable: true },
    layout: 'centered'
  },

  decorators: [
    withThemeByDataAttribute({
      themes: { light: 'light', dark: 'dark' },
      defaultTheme: 'light',
      attributeName: 'data-theme'
    })
  ]
};

export default preview;
