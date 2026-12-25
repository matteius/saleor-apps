import { withSentryConfig } from "@sentry/nextjs/config";
import { type NextConfig } from "next";

import { appBridgePaths } from "./app-bridge-paths";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  output: process.env.NEXT_OUTPUT === "standalone" ? "standalone" : undefined,
  transpilePackages: [
    "@saleor/apps-otel",
    "@saleor/apps-logger",
    "@saleor/apps-shared",
    "@saleor/apps-ui",
    "@saleor/react-hook-form-macaw",
    "@saleor/webhook-utils",
  ],
  experimental: {
    optimizePackageImports: ["@sentry/nextjs", "@sentry/node"],
  },
  bundlePagesRouterDependencies: true,
  serverExternalPackages: [
    /*
     * The local hosting guard uses the same SDK decryptor as the app.
     * Keep its native entry point in the standalone dependency trace.
     */
    "@saleor/app-sdk",
    /*
     * Share one @opentelemetry/api instance between instrumentation and routes. With a bundled
     * copy, tracers created at module load (e.g. app-sdk DynamoAPL) stay no-op when a route
     * loads before register(), which happens on Vercel since Next 16.
     */
    "@opentelemetry/api",
    /*
     * The deps below are have node-related features. When the flag "bundlePagesExternals" is enabled, They raise errors,
     * So we must explicitly declare them as externals.
     * more info: https://nextjs.org/docs/app/api-reference/next-config-js/serverExternalPackages
     */
    "handlebars",
    "handlebars-helpers",
    "@aws-sdk/client-dynamodb",
    "@aws-sdk/lib-dynamodb",
    "@aws-sdk/util-dynamodb",
    "dynamodb-toolbox",
  ],
  webpack: (config, { isServer }) => {
    config.resolve.alias = {
      ...config.resolve.alias,
      "@saleor/app-sdk/app-bridge$": appBridgePaths.appBridge,
      "@saleor/app-sdk/app-bridge/next$": appBridgePaths.appBridgeNext,
    };
    if (isServer) {
      // Ignore opentelemetry warnings - https://github.com/open-telemetry/opentelemetry-js/issues/4173
      config.ignoreWarnings = [{ module: /require-in-the-middle/ }, { module: /mjml/ }];
    }

    /*
     *When the flag "bundlePagesExternals" is enabled, handlebars cannot be properly loaded,
     *so we must explicitly declare what file we load.
     */
    config.resolve.alias.handlebars = "handlebars/dist/handlebars.js";

    return config;
  },
};

// Make sure to export sentry config as the last one - https://docs.sentry.io/platforms/javascript/guides/nextjs/manual-setup/#apply-instrumentation-to-your-app
export default withSentryConfig(nextConfig, {
  org: "opensensor-engineering",
  project: "saleor-smtp",
  authToken: process.env.SENTRY_AUTH_TOKEN,
  release: { name: process.env.SENTRY_RELEASE },
  sourcemaps: { deleteSourcemapsAfterUpload: true },
  silent: !process.env.CI,
  widenClientFileUpload: true,
  tunnelRoute: "/monitoring",
  webpack: {
    // Sentry's API route wrapper stops @vercel/otel from recording spans when Sentry tracing is off. Errors are still captured via onRequestError (src/instrumentation.ts)
    autoInstrumentServerFunctions: false,
    treeshake: {
      removeDebugLogging: true,
    },
  },
});
