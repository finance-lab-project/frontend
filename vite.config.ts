import {defineConfig} from 'vite';

export default defineConfig(({mode}) => ({
  build: mode === 'examples'
    ? {outDir:'dist-examples', rollupOptions:{input:{foundations:'foundations.html'}}}
    : {outDir:'dist', rollupOptions:{input:{budget:'index.html'}}}
}));
