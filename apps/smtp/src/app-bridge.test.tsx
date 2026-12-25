import { AppBridgeProvider } from "@saleor/app-sdk/app-bridge";
import { ThemeSynchronizer } from "@saleor/apps-shared/theme-synchronizer";
import { ThemeProvider } from "@saleor/macaw-ui";
import { renderToString } from "react-dom/server";
import { expect, test } from "vitest";

test("SMTP provides its App Bridge context to shared theme consumers", () => {
  expect(() =>
    renderToString(
      <ThemeProvider defaultTheme="defaultLight">
        <AppBridgeProvider>
          <ThemeSynchronizer />
        </AppBridgeProvider>
      </ThemeProvider>,
    ),
  ).not.toThrow();
});
