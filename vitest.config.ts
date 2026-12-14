import path from "node:path";
import { playwright } from "@vitest/browser-playwright";
import { defineConfig, mergeConfig } from "vitest/config";
import { storybookTest } from "@storybook/addon-vitest/vitest-plugin";
import viteConfig from "./vite.config.ts";

export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      projects: [
        {
          extends: true,
          test: {
            name: "unit",
            include: ["src/**/*.test.{ts,tsx}"],
            environment: "jsdom",
            environmentOptions: { jsdom: { url: "http://localhost" } },
            setupFiles: ["./test/setup.ts"],
            clearMocks: true,
            css: false,
            testTimeout: 15_000,
          },
        },
        {
          extends: true,
          plugins: [
            storybookTest({
              configDir: path.resolve(import.meta.dirname, ".storybook"),
              storybookScript: "npm run storybook -- --no-open",
              storybookUrl: "http://localhost:6006",
              tags: { include: ["test"], exclude: [], skip: [] },
            }),
          ],
          test: {
            name: "storybook",
            setupFiles: ["./.storybook/vitest.setup.ts"],
            testTimeout: 20_000,
            browser: {
              enabled: true,
              provider: playwright({
                launchOptions: {
                  args: [
                    "--use-fake-device-for-media-stream",
                    "--use-fake-ui-for-media-stream",
                  ],
                },
                actionTimeout: 5_000,
              }),
              headless: true,
              instances: [{ browser: "chromium" }],
            },
          },
        },
      ],
    },
  }),
);
