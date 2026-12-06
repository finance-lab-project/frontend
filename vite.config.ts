import {defineConfig} from 'vite';
export default defineConfig({
  build: {rollupOptions: {input: {budget: 'index.html', foundations: 'foundations.html'}}}
});
