import type {StorybookConfig} from '@storybook/react-vite';
const config: StorybookConfig = {
  framework: '@storybook/react-vite',
  stories: ['../stories/**/*.stories.tsx'],
  async viteFinal(config) {
    // Storybook owns its iframe and manager entry points.
    if (config.build?.rollupOptions) delete config.build.rollupOptions.input;
    return config;
  }
};
export default config;
