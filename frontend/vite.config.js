import { defineConfig } from 'vite';

export default defineConfig({
    root: './',
    publicDir: 'public',
    server: {
        port: 5173,
        open: true,
        strictPort: false
    },
    build: {
        outDir: 'dist',
        minify: 'terser'
    },
    resolve: {
        extensions: ['.js', '.json']
    }
});
