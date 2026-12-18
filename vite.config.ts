import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base: './' 로 두면 GitHub Pages·학교 서버 등 어떤 하위 경로에 올려도 동작합니다.
export default defineConfig({
  base: './',
  plugins: [react()],
});
