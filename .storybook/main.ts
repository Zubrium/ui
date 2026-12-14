import type { StorybookConfig } from "@storybook/react-vite";

const config: StorybookConfig = {
  staticDirs: [{ from: "../licenses/fonts", to: "/licenses/fonts" }],
  stories: ["../src/**/*.mdx", "../src/**/*.stories.@(ts|tsx)"],
  addons: [
    "@storybook/addon-docs",
    "@storybook/addon-a11y",
    "@storybook/addon-themes",
    "@storybook/addon-vitest",
  ],
  framework: {
    name: "@storybook/react-vite",
    options: {},
  },
  docs: {},
  viteFinal: async (config) => {
    config.resolve ??= {};
    config.resolve.dedupe = [
      ...new Set([...(config.resolve.dedupe ?? []), "react", "react-dom"]),
    ];

    // Scan the lazy stories up front so opening a component doesn't replace the running React optimizer output.
    config.optimizeDeps ??= {};
    config.optimizeDeps.entries = [
      ...[config.optimizeDeps.entries ?? []].flat(),
      ".storybook/preview.tsx",
      "src/**/*.stories.{ts,tsx}",
    ];

    // GitHub Pages serves project sites from /<repo>/.
    if (process.env.STORYBOOK_BASE_PATH) {
      config.base = process.env.STORYBOOK_BASE_PATH;
    }
    return config;
  },
};

export default config;
