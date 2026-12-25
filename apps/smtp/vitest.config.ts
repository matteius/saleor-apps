import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

import { appBridgePaths } from "./app-bridge-paths";
export default defineConfig({
  resolve: {
    alias: [
      { find: /^@saleor\/app-sdk\/app-bridge$/, replacement: appBridgePaths.appBridge },
      { find: /^@saleor\/app-sdk\/app-bridge\/next$/, replacement: appBridgePaths.appBridgeNext },
    ],
  },
  plugins: [react()],
  test: {
    include: ["src/**/*.test.{ts,tsx}"],
    environment: "jsdom",
    setupFiles: "./src/setup-tests.ts",
    css: false,
    sequence: {
      /**
       * Shuffle tests to avoid side effects, where test_2 relies on something that test_1 did.
       * Now tests will fail a little earlier
       */
      shuffle: true,
    },
  },
});
