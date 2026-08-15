import { fileURLToPath } from "url";
import { defineConfig, ModuleNode } from "vite";
import { ViteMinifyPlugin } from 'vite-plugin-minify';

export default defineConfig({
  base: './',
  resolve: {
    alias: {
      // vendored js13k-branch build, see src/vendor/littlejs/README.md
      littlejsengine: fileURLToPath(new URL('./src/vendor/littlejs/littlejs.esm.js', import.meta.url)),
    },
  },
  plugins: [
    ViteMinifyPlugin({}),
    {
      // LittleJS owns global engine state (canvas, WebGL, input, RAF
      // loop), so partial HMR would leave ghost listeners and a
      // duplicate render loop. Replace HMR with a full page reload.
      name: 'littlejs-full-reload',
      handleHotUpdate({ server, modules, timestamp }) {
        // invalidate manually since returning [] skips normal HMR
        const invalidatedModules = new Set<ModuleNode>();
        for (const mod of modules) {
          server.moduleGraph.invalidateModule(mod, invalidatedModules, timestamp, true);
        }
        server.ws.send({ type: 'full-reload' });
        return [];
      },
    },
  ],
  build: {
    rollupOptions: {
      external: [
        'banner.png',
        'icon.png',
      ],
    },
    modulePreload: false,
    minify: "terser",
    terserOptions: {
      mangle: {
        toplevel: true,
        eval: true,
        properties: true,
      },
      compress: {
        booleans_as_integers: true,
        drop_console: true,
        drop_debugger: true,
        ecma: 2020,
        hoist_funs: true,
        hoist_vars: false,
        module: true,
        toplevel: true,
      },
      format: {
        comments: false,
      }
    },
  },
});
