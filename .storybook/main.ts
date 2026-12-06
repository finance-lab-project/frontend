import type {StorybookConfig} from '@storybook/react-vite';
const config: StorybookConfig = {
  framework: '@storybook/react-vite',
  stories: ['../stories/**/*.stories.tsx'],
  async viteFinal(config) {
    // Storybook owns its iframe and manager entry points.
    // Drop only our application entries; leave Storybook's generated iframe in place.
    const options = config.build?.rollupOptions;
    if (options?.input && typeof options.input === 'object' && !Array.isArray(options.input)) {
      delete options.input.budget;
      delete options.input.foundations;
      delete options.input.settings;
    }
    return config;
  }
};
export default config;
