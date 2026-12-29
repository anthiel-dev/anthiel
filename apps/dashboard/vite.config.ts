import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig, type PluginOption } from "vite";

const config = defineConfig(async ({ command }) => {
  const plugins: PluginOption[] = [
    tailwindcss(),
    tanstackStart({
      // Every page renders in the browser, so the build is one static shell a Worker serves for all paths.
      spa: {
        enabled: true,
        prerender: { outputPath: "/index.html" },
      },
    }),
    viteReact(),
  ];

  // Devtools inject markup that can mismatch SSR hydration; keep them out of production builds.
  if (command === "serve") {
    const { devtools } = await import("@tanstack/devtools-vite");
    plugins.unshift(devtools());
  }

  return {
    resolve: {
      tsconfigPaths: true,
    },
    plugins,
  };
});

export default config;
